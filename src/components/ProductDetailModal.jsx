import { useState } from 'react';
import { Check, ShieldCheck, Truck, X } from 'lucide-react';
import { calculateTenureRent, convertFromInr, formatFromInr, formatMoney } from '../../shared/pricing.js';
import { ProductVisual } from './ProductVisual.jsx';

export function ProductDetailModal({
  product,
  selectedCity,
  activeArea,
  onClose,
  onAddToCart,
}) {
  const [tenure, setTenure] = useState(12);

  if (!product) return null;

  const tenures = Array.isArray(product.tenureOptions) && product.tenureOptions.length > 0
    ? product.tenureOptions
    : [12];

  const activeTenure = tenures.includes(tenure) ? tenure : tenures[tenures.length - 1];
  const pricing = calculateTenureRent(product.baseMonthlyRent12, activeTenure);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-title"
        className="w-full max-w-4xl bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden my-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div className="text-xs text-zinc-500 flex items-center gap-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.subCategory}</span>
            <span aria-hidden="true">·</span>
            <span>Available in {selectedCity}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-zinc-50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-200">
            <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200">
              <ProductVisual
                imageUrl={product.imageUrl}
                visualKey={product.visualKey}
                name={product.name}
              />
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-600 border-b border-zinc-200 pb-2">
                <span>Dimensions</span>
                <span className="font-mono text-zinc-900">{product.dimensions}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-600 border-b border-zinc-200 pb-2">
                <span>Stock in {selectedCity}</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {product.stockAvailable} of {product.stockTotal} units ready
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                {product.highlights.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-zinc-700">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
            <div className="space-y-5">
              <div>
                <h2 id="pdp-title" className="font-display text-2xl font-bold text-zinc-900 leading-tight">
                  {product.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{product.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-zinc-700">Choose Rental Duration</span>
                  {pricing.discountPercent > 0 && (
                    <span className="text-xs font-medium text-emerald-700">
                      Save {pricing.discountPercent}% vs 3-mo plan
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {tenures.map((m) => {
                    const opt = calculateTenureRent(product.baseMonthlyRent12, m);
                    const selected = activeTenure === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTenure(m)}
                        className={`px-2 py-2.5 rounded-lg border text-center transition-colors cursor-pointer ${
                          selected
                            ? 'border-rose-600 bg-rose-50/70 text-rose-900'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <div className="text-xs font-semibold whitespace-nowrap">{m} months</div>
                        <div className="font-mono tabular-nums text-[11px] text-zinc-600 mt-0.5">
                          {formatFromInr(opt.monthlyRent, activeArea)}/mo
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-b border-zinc-200 py-4 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-zinc-600">Monthly Rent ({activeTenure} mo)</span>
                  <span className="font-mono tabular-nums text-2xl font-semibold text-zinc-900">
                    {formatFromInr(pricing.monthlyRent, activeArea)}
                    <span className="text-xs font-normal text-zinc-500">/mo</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600">Refundable Security Deposit</span>
                  <span className="font-mono tabular-nums font-medium text-zinc-900">
                    {formatFromInr(product.securityDeposit, activeArea)}
                  </span>
                </div>
                {activeArea?.isCrossBorder && (
                  <div className="flex items-center justify-between text-xs text-zinc-600">
                    <span>International Customs & Shipping ({activeArea.country})</span>
                    <span className="font-mono tabular-nums text-zinc-900">
                      {formatFromInr(activeArea.crossBorderFeeInr || 0, activeArea)} one-time
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <span>
                    Free delivery & setup above {formatMoney(convertFromInr(activeArea?.freeDeliveryAbove || 1500, activeArea), activeArea)}/mo
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <span>Free repairs, swaps, and relocation support included</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={product.stockAvailable < 1}
                onClick={() => {
                  onAddToCart(product, activeTenure);
                  onClose();
                }}
                className="flex-1 py-3 px-5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:bg-zinc-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {product.stockAvailable > 0
                  ? `Add to Bag · ${formatFromInr(pricing.monthlyRent, activeArea)}/mo`
                  : 'Currently Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
