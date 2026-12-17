import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { calculateTenureRent } from '../shared/pricing.js';

export class AiPricingError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'AiPricingError';
    this.status = status;
  }
}

const PRICING_CACHE_TTL_MS = 60_000;
const MODEL_TIMEOUT_MS = 5_500;
const TOTAL_BUDGET_MS = 9_500;
const pricingCache = new Map();
let cachedClient = null;
let cachedApiKey = null;

function getAiClient(apiKey) {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

function withTimeout(promise, ms, label) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new AiPricingError(`${label} timed out. Please try again.`, 504));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId) clearTimeout(timerId);
  });
}

export async function generateDynamicPricingRecommendation({
  product,
  area,
  tenureMonths = 12,
  demandContext = 'Standard Quarter',
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiPricingError(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in project Secrets to use AI dynamic pricing.',
      503
    );
  }

  const normalizedTenure = Number(tenureMonths) || 12;
  const cacheKey = [
    product.id,
    product.baseMonthlyRent12,
    product.securityDeposit,
    product.stockAvailable,
    area?.city || 'Chennai',
    normalizedTenure,
    demandContext,
  ].join('|');

  const cached = pricingCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < PRICING_CACHE_TTL_MS) {
    return cached.value;
  }

  const ai = getAiClient(apiKey);
  const utilizationPct = product.stockTotal > 0
    ? Math.round(((product.stockTotal - product.stockAvailable) / product.stockTotal) * 100)
    : 0;
  const currentTenurePricing = calculateTenureRent(product.baseMonthlyRent12, normalizedTenure);

  const prompt = [
    'RentEase dynamic pricing JSON for SKU & market:',
    `SKU: ${product.name} (${product.category}/${product.subCategory})`,
    `Base 12m Rent INR: ${product.baseMonthlyRent12} | ${currentTenurePricing.months}m Quote INR: ${currentTenurePricing.monthlyRent} | Deposit INR: ${product.securityDeposit}`,
    `Stock: ${product.stockAvailable}/${product.stockTotal} (${utilizationPct}% utilized) | Rented: ${product.rentedCount}`,
    `Market: ${area?.city || 'Chennai'} (${area?.country || 'India'}), CrossBorder=${area?.isCrossBorder ? 'Yes' : 'No'}, FeeINR=${area?.crossBorderFeeInr || 0}, Season=${demandContext}`,
    'Rules: Keep recommendedMonthlyRentInr within -20% to +25% of baseMonthlyRent12, demandMultiplier in 0.80..1.25, confidenceScore in 0..100, demandSignal 2-4 words, pricingRationale 1-2 short sentences, 3 concise marketFactors.',
  ].join('\n');

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      recommendedMonthlyRentInr: { type: Type.INTEGER },
      recommendedDepositInr: { type: Type.INTEGER },
      suggestedResalePriceInr: { type: Type.INTEGER },
      demandMultiplier: { type: Type.NUMBER },
      demandSignal: { type: Type.STRING },
      confidenceScore: { type: Type.INTEGER },
      pricingRationale: { type: Type.STRING },
      marketFactors: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    required: [
      'recommendedMonthlyRentInr',
      'recommendedDepositInr',
      'suggestedResalePriceInr',
      'demandMultiplier',
      'demandSignal',
      'confidenceScore',
      'pricingRationale',
      'marketFactors',
    ],
  };

  // Prioritize fastest low-latency model first, with low-thinking fallback
  const modelAttempts = [
    {
      model: 'gemini-3.1-flash-lite',
      config: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    },
    {
      model: 'gemini-4-hydrogen',
      config: {
        responseMimeType: 'application/json',
        responseSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    },
  ];

  const startedAt = Date.now();
  let lastError = null;

  for (const { model, config } of modelAttempts) {
    const remainingBudget = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (remainingBudget < 1000) {
      break;
    }
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config,
        }),
        Math.min(MODEL_TIMEOUT_MS, remainingBudget),
        'AI pricing analysis'
      );

      const rawText = response.text;
      if (!rawText) {
        throw new AiPricingError('Gemini AI returned an empty pricing response.', 502);
      }

      const parsed = JSON.parse(rawText);
      const result = {
        recommendedMonthlyRentInr: Math.max(
          99,
          Math.round(Number(parsed.recommendedMonthlyRentInr) || product.baseMonthlyRent12)
        ),
        recommendedDepositInr: Math.max(
          0,
          Math.round(Number(parsed.recommendedDepositInr) || product.securityDeposit)
        ),
        suggestedResalePriceInr: Math.max(
          999,
          Math.round(Number(parsed.suggestedResalePriceInr) || product.baseMonthlyRent12 * 18)
        ),
        demandMultiplier: Number((Number(parsed.demandMultiplier) || 1).toFixed(2)),
        demandSignal: String(parsed.demandSignal || '').trim().slice(0, 60) || 'Market Balanced',
        confidenceScore: Math.min(100, Math.max(1, Math.round(Number(parsed.confidenceScore) || 85))),
        pricingRationale: String(parsed.pricingRationale || '').trim().slice(0, 400),
        marketFactors: Array.isArray(parsed.marketFactors)
          ? parsed.marketFactors.map((f) => String(f)).slice(0, 4)
          : [],
        model,
        utilizationPct,
        generatedAt: new Date().toISOString(),
      };

      if (pricingCache.size >= 100) {
        const oldestKey = pricingCache.keys().next().value;
        if (oldestKey) pricingCache.delete(oldestKey);
      }
      pricingCache.set(cacheKey, { ts: Date.now(), value: result });

      return result;
    } catch (err) {
      lastError = err;
      const status = typeof err?.status === 'number' ? err.status : 502;
      const isTransient = status === 429 || status === 500 || status === 503 || status === 504;
      if (!isTransient) {
        break;
      }
    }
  }

  if (lastError instanceof AiPricingError) {
    throw lastError;
  }
  const status = typeof lastError?.status === 'number' ? lastError.status : 502;
  let message = lastError instanceof Error ? lastError.message : 'Gemini AI pricing service request failed.';
  try {
    const parsedErr = JSON.parse(message);
    if (parsedErr?.error?.message) {
      message = parsedErr.error.message;
    }
  } catch {
    // Keep original message if not JSON-wrapped
  }
  throw new AiPricingError(message, status >= 400 && status < 600 ? status : 502);
}
