import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, CheckCircle2, Globe, MapPin, ShieldCheck, X } from 'lucide-react';
import { convertFromInr, formatFromInr, formatMoney } from '../../shared/pricing.js';
import { api } from '../lib/api.js';
import { ProductVisual } from './ProductVisual.jsx';

export function ResaleView({
  serviceAreas,
  selectedCity,
  user,
  token,
  onCityChange,
  onRequireAuth,
  onOrderComplete,
  onViewOrders,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [conditionFilter, setConditionFilter] = useState('All');

  // Buyout modal state
  const [buyingItem, setBuyingItem] = useState(null);
  const [city, setCity] = useState(selectedCity);
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [postalMsg, setPostalMsg] = useState(null);
  const [postalValid, setPostalValid] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [buyError, setBuyError] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const activeArea = useMemo(
    () => serviceAreas.find((a) => a.city === selectedCity) ?? serviceAreas[0],
    [serviceAreas, selectedCity]
  );

  const checkoutArea = useMemo(
    () => serviceAreas.find((a) => a.city === city) ?? activeArea,
    [serviceAreas, city, activeArea]
  );

  async function loadResale(targetCity) {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getResaleCatalog(targetCity);
      setItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load resale marketplace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setCity(selectedCity);
    loadResale(selectedCity);
  }, [selectedCity]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (conditionFilter !== 'All' && item.conditionGrade !== conditionFilter) return false;
      return true;
    });
  }, [items, categoryFilter, conditionFilter]);

  function openBuyModal(item) {
    setConfirmedOrder(null);
    setBuyError(null);
    setPostalMsg(null);
    setPostalValid(null);
    setCity(selectedCity);
    setPincode('');
    setAddress('');
    setBuyingItem(item);
  }

  async function handleCheckPostal() {
    setPostalMsg(null);
    try {
      const res = await api.checkPincode(city, pincode.trim());
      setPostalValid(res.serviceable);
      setPostalMsg(res.message);
    } catch (err) {
      setPostalValid(false);
      setPostalMsg(err instanceof Error ? err.message : 'Unable to verify postal code.');
    }
  }

  async function handlePurchase(e) {
    e.preventDefault();
    setBuyError(null);
    if (!user || !token) {
      onRequireAuth();
      return;
    }
    if (user.role === 'admin') {
      setBuyError('Sign in with a customer account to purchase refurbished units.');
      return;
    }
    if (!buyingItem) return;

    setSubmitting(true);
    try {
      const result = await api.buyResaleItem(token, {
        resaleItemId: buyingItem.id,
        city,
        pincode: pincode.trim(),
        address: address.trim(),
      });
      setConfirmedOrder(result.order);
      await loadResale(selectedCity);
      onOrderComplete?.();
    } catch (err) {
      setBuyError(err instanceof Error ? err.message : 'Purchase failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const deliveryFeeInr = checkoutArea?.isCrossBorder ? checkoutArea.deliveryFee : 0;
  const crossBorderFeeInr = checkoutArea?.isCrossBorder ? checkoutArea.crossBorderFeeInr || 0 : 0;
  const modalTotalLocal = buyingItem
    ? convertFromInr(buyingItem.resalePriceInr + deliveryFeeInr + crossBorderFeeInr, checkoutArea)
    : 0;

  return (
    <main className="bg-zinc-50/70 min-h-[calc(100vh-64px)] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-rose-700">
                <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                <span>Certified Second-Hand Resale Marketplace</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>40-Point Technician Inspection & Warranty</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Buy inspected second-hand furniture & appliances.
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Save up to 50% off retail price on cleaned, quality-checked items in {selectedCity}, backed by a 6–12 month warranty.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs">
              <Globe className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
              <label htmlFor="resale-city-select" className="sr-only">Select City</label>
              <select
                id="resale-city-select"
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="bg-transparent font-medium text-zinc-900 focus:outline-none cursor-pointer"
              >
                {serviceAreas.map((area) => (
                  <option key={area.id} value={area.city}>
                    {area.city} ({area.currency || 'INR'})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
            {['All', 'Furniture', 'Appliances'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  categoryFilter === cat ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
            {['All', 'Mint', 'Gently Used', 'Refurbished'].map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setConditionFilter(grade)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  conditionFilter === grade ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">{error}</div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-zinc-200 rounded-xl p-4 animate-pulse space-y-4">
                <div className="aspect-[4/3] bg-zinc-200 rounded-lg" />
                <div className="h-4 bg-zinc-200 rounded w-2/3" />
                <div className="h-8 bg-zinc-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-2">
            <p className="font-display text-lg font-semibold text-zinc-900">No certified resale units match this filter</p>
            <p className="text-sm text-zinc-600">Try resetting the condition grade or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const savingsPct = Math.max(10, Math.round(((item.originalMrpInr - item.resalePriceInr) / item.originalMrpInr) * 100));
              return (
                <article
                  key={item.id}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden relative">
                      <ProductVisual imageUrl={item.imageUrl} visualKey={item.visualKey} name={item.name} />
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span className="font-medium text-emerald-700">{item.conditionGrade}</span>
                        <span className="font-mono">Used {item.ageMonths} mo · {item.warrantyMonths} mo warranty</span>
                      </div>
                      <h2 className="font-display text-base font-semibold text-zinc-900 leading-snug">
                        {item.name}
                      </h2>
                      <p className="text-xs text-zinc-600 leading-relaxed">{item.inspectionNotes}</p>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono tabular-nums text-lg font-semibold text-zinc-900">
                          {formatFromInr(item.resalePriceInr, activeArea)}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-zinc-400 line-through">
                          {formatFromInr(item.originalMrpInr, activeArea)}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-emerald-700">
                        Save {savingsPct}% · {item.stockAvailable} left in {selectedCity}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={item.stockAvailable < 1}
                      onClick={() => openBuyModal(item)}
                      className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {item.stockAvailable > 0 ? 'Buy Outright' : 'Sold Out'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {buyingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 backdrop-blur-[2px] p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resale-buy-title"
            className="w-full max-w-md bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden my-auto"
          >
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 id="resale-buy-title" className="font-display text-base font-semibold text-zinc-900">
                {confirmedOrder ? 'Resale Purchase Confirmed' : 'Buy Certified Refurbished Unit'}
              </h2>
              <button
                type="button"
                onClick={() => setBuyingItem(null)}
                aria-label="Close buyout dialog"
                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmedOrder ? (
              <div className="p-6 space-y-5">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Order #{confirmedOrder.id} Scheduled</span>
                  </div>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    {confirmedOrder.itemName} ({confirmedOrder.conditionGrade}) will ship to {confirmedOrder.address}, {confirmedOrder.city} ({confirmedOrder.pincode}).
                  </p>
                </div>
                <div className="flex items-center justify-between text-sm border-t border-zinc-200 pt-3">
                  <span className="text-zinc-600">Total Paid ({confirmedOrder.warrantyMonths} mo warranty)</span>
                  <span className="font-mono font-semibold text-zinc-900">
                    {formatMoney(confirmedOrder.totalAmountLocal, checkoutArea)}
                  </span>
                </div>
                <div className="flex gap-2.5">
                  {onViewOrders && (
                    <button
                      type="button"
                      onClick={() => {
                        setBuyingItem(null);
                        onViewOrders();
                      }}
                      className="flex-1 py-2.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                    >
                      View in My Orders
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBuyingItem(null)}
                    className="flex-1 py-2.5 text-xs font-medium text-zinc-800 border border-zinc-300 hover:border-zinc-400 bg-white rounded-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePurchase} className="p-6 space-y-4">
                <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-1">
                  <div className="text-sm font-semibold text-zinc-900">{buyingItem.name}</div>
                  <div className="text-xs text-zinc-600 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>{buyingItem.conditionGrade} · {buyingItem.warrantyMonths}-month RentEase warranty</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Delivery City</label>
                    <select
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setPostalMsg(null);
                      }}
                      className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
                    >
                      {serviceAreas.map((a) => (
                        <option key={a.id} value={a.city}>
                          {a.city} ({a.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Postal Code</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        maxLength={12}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        onBlur={() => {
                          if (pincode.trim().length >= 3) {
                            handleCheckPostal();
                          }
                        }}
                        placeholder={checkoutArea?.postalHint?.match(/\(([^)]+)\)/)?.[1] || '600042'}
                        className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={handleCheckPostal}
                        className="px-2.5 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
                      >
                        Check
                      </button>
                    </div>
                  </div>
                </div>

                {postalMsg && (
                  <p className={`text-xs flex items-center gap-1.5 ${postalValid ? 'text-emerald-700' : 'text-amber-700'}`}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{postalMsg}</span>
                  </p>
                )}

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Delivery Address</label>
                  <textarea
                    required
                    minLength={8}
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, apartment number, area..."
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                  />
                </div>

                <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-600">
                    <span>Refurbished Unit Price</span>
                    <span className="font-mono text-zinc-900">{formatFromInr(buyingItem.resalePriceInr, checkoutArea)}</span>
                  </div>
                  {checkoutArea?.isCrossBorder && (
                    <div className="flex justify-between text-zinc-600">
                      <span>Cross-Border Freight & Customs</span>
                      <span className="font-mono text-zinc-900">{formatFromInr(deliveryFeeInr + crossBorderFeeInr, checkoutArea)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-sm text-zinc-900 pt-1.5 border-t border-zinc-200">
                    <span>Total Outright Price</span>
                    <span className="font-mono">{formatMoney(modalTotalLocal, checkoutArea)}</span>
                  </div>
                </div>

                {buyError && (
                  <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">{buyError}</div>
                )}

                {!user ? (
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                  >
                    Sign In / Register to Complete Purchase
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    {submitting ? 'Confirming Purchase...' : `Confirm Purchase · ${formatMoney(modalTotalLocal, checkoutArea)}`}
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
