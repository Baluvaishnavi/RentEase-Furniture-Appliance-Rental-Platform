export function calculateTenureRent(base12, months) {
  if (months === 3) {
    return { months, monthlyRent: Math.round(base12 * 1.25), discountPercent: 0 };
  }
  if (months === 6) {
    return { months, monthlyRent: Math.round(base12 * 1.12), discountPercent: 10 };
  }
  if (months === 12) {
    return { months, monthlyRent: base12, discountPercent: 20 };
  }
  return { months, monthlyRent: Math.round(base12 * 0.88), discountPercent: 30 };
}

export function convertFromInr(amountInr, area) {
  const numeric = Number(amountInr) || 0;
  const rate = area && typeof area.exchangeRateFromInr === 'number' && area.exchangeRateFromInr > 0
    ? area.exchangeRateFromInr
    : 1;
  if (rate === 1) {
    return Math.round(numeric);
  }
  if (numeric === 0) return 0;
  return Math.max(1, Math.round(numeric * rate));
}

export function formatMoney(localAmount, area) {
  const currency = area?.currency || 'INR';
  const symbol = area?.currencySymbol || '₹';
  const num = Math.round(Number(localAmount) || 0);
  const formatted = num.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US');
  return `${symbol}${formatted}`;
}

export function formatFromInr(amountInr, area) {
  return formatMoney(convertFromInr(amountInr, area), area);
}

export function isCrossBorderArea(area) {
  return Boolean(area && area.isCrossBorder);
}
