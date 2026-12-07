import express from 'express';
import { calculateTenureRent, convertFromInr } from '../../shared/pricing.js';
import { AiPricingError, generateDynamicPricingRecommendation } from '../pricingAi.js';
import {
  findProductById,
  getMeta,
  getStorageMode,
  listProducts,
  listResaleItems,
  listServiceAreas,
} from '../store.js';
import { validatePostalCode } from '../helpers.js';

export function createPublicRouter() {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'RentEase API', storage: getStorageMode() });
  });

  router.get('/catalog', async (req, res, next) => {
    try {
      const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
      const [allProducts, allAreas, meta] = await Promise.all([
        listProducts(),
        listServiceAreas(),
        getMeta(),
      ]);

      const products = allProducts.filter((p) => {
        if (!p.active) return false;
        return !city || p.cities.includes(city);
      });

      res.json({
        products,
        serviceAreas: allAreas.filter((a) => a.active),
        businessProfile: meta.businessProfile,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/service-areas/check', async (req, res, next) => {
    try {
      const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
      const pincode = typeof req.query.pincode === 'string' ? req.query.pincode.trim() : '';
      const allAreas = await listServiceAreas();
      const area = allAreas.find((a) => a.city.toLowerCase() === city.toLowerCase() && a.active);

      if (!area) {
        res.status(404).json({
          serviceable: false,
          message: 'City is currently outside our active delivery zone.',
        });
        return;
      }

      const check = validatePostalCode(area, pincode);
      res.json({
        serviceable: check.valid,
        area,
        message: check.message,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/resale', async (req, res, next) => {
    try {
      const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
      const [allItems, allAreas] = await Promise.all([listResaleItems(), listServiceAreas()]);

      const items = allItems.filter((item) => {
        if (!item.active) return false;
        return !city || item.cities.includes(city);
      });

      res.json({
        items,
        serviceAreas: allAreas.filter((a) => a.active),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/pricing/recommend', async (req, res, next) => {
    try {
      const { productId, city, tenureMonths, demandContext } = req.body ?? {};
      if (typeof productId !== 'string' || !productId.trim()) {
        res.status(400).json({ error: 'productId is required for AI pricing recommendation.' });
        return;
      }

      const [product, areas] = await Promise.all([
        findProductById(productId.trim()),
        listServiceAreas(),
      ]);
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const area =
        areas.find((a) => typeof city === 'string' && a.city.toLowerCase() === city.trim().toLowerCase()) ||
        areas[0];

      const rec = await generateDynamicPricingRecommendation({
        product,
        area,
        tenureMonths: Number(tenureMonths) || 12,
        demandContext:
          typeof demandContext === 'string' && demandContext.trim()
            ? demandContext.trim().slice(0, 80)
            : 'Standard Quarter',
      });

      const tenurePricing = calculateTenureRent(rec.recommendedMonthlyRentInr, Number(tenureMonths) || 12);

      res.json({
        recommendation: rec,
        localized: {
          currency: area?.currency || 'INR',
          currencySymbol: area?.currencySymbol || '₹',
          city: area?.city || 'Chennai',
          recommendedMonthlyRentLocal: convertFromInr(rec.recommendedMonthlyRentInr, area),
          recommendedTenureRentLocal: convertFromInr(tenurePricing.monthlyRent, area),
          recommendedDepositLocal: convertFromInr(rec.recommendedDepositInr, area),
          suggestedResalePriceLocal: convertFromInr(rec.suggestedResalePriceInr, area),
        },
      });
    } catch (err) {
      if (err instanceof AiPricingError) {
        const safeStatus =
          err.status === 503 || err.status === 429
            ? 429
            : err.status === 502 || err.status === 504
              ? 500
              : err.status;
        res.status(safeStatus).json({ error: err.message });
        return;
      }
      next(err);
    }
  });

  return router;
}
