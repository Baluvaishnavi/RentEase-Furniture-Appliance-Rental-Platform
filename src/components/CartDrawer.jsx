import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Minus, Plus, Trash2, X } from 'lucide-react';
import { calculateTenureRent, convertFromInr, formatFromInr, formatMoney } from '../../shared/pricing.js';
import { api } from '../lib/api.js';

function getDefaultDeliveryDate() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().slice(0, 10);
}

export function CartDrawer({
  open,
  items,
  products,
  serviceAreas,
  selectedCity,
  user,
  token,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onRequireAuth,
  onOrderSuccess,
  onViewOrders,
}) {
  const [city, setCity] = useState(selectedCity);
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getDefaultDeliveryDate);
  const [pincodeCheckMsg, setPincodeCheckMsg] = useState(null);
  const [pincodeServiceable, setPincodeServiceable] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (open) {
      setCity(selectedCity);
      setPincodeCheckMsg(null);
      setError(null);
    }
  }, [open, selectedCity]);

  if (!open) return null;

  const activeArea = serviceAreas.find((a) => a.city === city) ?? serviceAreas[0];

  const resolvedItems = items
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      const pricing = calculateTenureRent(product.baseMonthlyRent12, ci.tenureMonths);
      return {
        ...ci,
        product,
        monthlyRentInr: pricing.monthlyRent,
        monthlyRentLocal: convertFromInr(pricing.monthlyRent, activeArea),
        depositLocal: convertFromInr(product.securityDeposit, activeArea),
      };
    })
    .filter((x) => x !== null);

  const monthlySubtotalInr = resolvedItems.reduce((sum, i) => sum + i.monthlyRentInr * i.quantity, 0);
  const monthlySubtotalLocal = resolvedItems.reduce((sum, i) => sum + i.monthlyRentLocal * i.quantity, 0);
  const depositSubtotalLocal = resolvedItems.reduce((sum, i) => sum + i.depositLocal * i.quantity, 0);
  const deliveryFeeInr =
    resolvedItems.length === 0 || !activeArea
      ? 0
      : monthlySubtotalInr >= activeArea.freeDeliveryAbove
        ? 0
        : activeArea.deliveryFee;
  const deliveryFeeLocal = convertFromInr(deliveryFeeInr, activeArea);
  const crossBorderFeeLocal = activeArea?.isCrossBorder
    ? convertFromInr(activeArea.crossBorderFeeInr || 0, activeArea)
    : 0;
  const dueNowLocal = depositSubtotalLocal + deliveryFeeLocal + crossBorderFeeLocal + monthlySubtotalLocal;

  async function handleVerifyPincode() {
    setPincodeCheckMsg(null);
    if (!pincode.trim()) {
      setPincodeServiceable(false);
      setPincodeCheckMsg(`Enter ${activeArea?.postalHint || 'a postal code'}.`);
      return;
    }
    try {
      const res = await api.checkPincode(city, pincode.trim());
      setPincodeServiceable(res.serviceable);
      setPincodeCheckMsg(res.message);
    } catch (err) {
      setPincodeServiceable(false);
      setPincodeCheckMsg(err instanceof Error ? err.message : 'Unable to check postal code.');
    }
  }

  async function handleCheckout(e) {
    e.preventDefault();
    setError(null);
    if (!user || !token) {
      onRequireAuth();
      return;
    }
    if (user.role === 'admin') {
      setError('Sign in with a customer account to place a rental order.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await api.createRentalOrder(token, {
        city,
        pincode: pincode.trim(),
        address: address.trim(),
        deliveryDate,
        items: resolvedItems.map((i) => ({
          productId: i.productId,
          tenureMonths: i.tenureMonths,
          quantity: i.quantity,
        })),
      });
      setConfirmedOrder(result.order);
      onClearCart();
      onOrderSuccess(result.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-zinc-900/45 backdrop-blur-[1px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-zinc-200 shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h2 id="cart-drawer-title" className="font-display text-lg font-semibold text-zinc-900">
            {confirmedOrder ? 'Order Confirmed' : 'Your Rental Bag'}
          </h2>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Close rental bag"
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Order #{confirmedOrder.id} Confirmed — Delivery Scheduled</span>
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Scheduled for {confirmedOrder.deliveryDate} at {confirmedOrder.address}, {confirmedOrder.city} ({confirmedOrder.pincode}).
                </p>
              </div>

              <div className="border border-zinc-200 rounded-xl divide-y divide-zinc-200">
                {confirmedOrder.items.map((item) => (
                  <div key={`${item.productId}-${item.tenureMonths}`} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-zinc-900">{item.productName}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {item.quantity} unit · {item.tenureMonths} months tenure
                      </div>
                    </div>
                    <div className="font-mono tabular-nums font-medium text-zinc-900">
                      {confirmedOrder.currencySymbol || '₹'}{(item.monthlyRent * item.quantity).toLocaleString('en-US')}/mo
                    </div>
                  </div>
                ))}
                <div className="p-4 bg-zinc-50 flex items-center justify-between text-sm">
                  <span className="text-zinc-600">Monthly Recurring Total ({confirmedOrder.currency || 'INR'})</span>
                  <span className="font-mono tabular-nums font-semibold text-zinc-900">
                    {confirmedOrder.currencySymbol || '₹'}{confirmedOrder.monthlyTotal.toLocaleString('en-US')}/mo
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {onViewOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      onViewOrders();
                    }}
                    className="flex-1 py-2.5 px-4 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                  >
                    View in My Orders
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 text-sm font-medium text-zinc-800 border border-zinc-300 hover:border-zinc-400 bg-white rounded-lg cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-base font-semibold text-zinc-900">Your rental bag is empty</p>
              <p className="text-sm text-zinc-500 max-w-xs mx-auto">
                Add furniture or home appliances from the catalog to calculate your monthly plan and delivery slot.
              </p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-6">
              <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl">
                {resolvedItems.map((item) => (
                  <div key={`${item.productId}-${item.tenureMonths}`} className="p-4 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-zinc-900 truncate">{item.product.name}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {item.tenureMonths} mo plan · {formatMoney(item.depositLocal, activeArea)} refundable deposit
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center border border-zinc-200 rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, item.tenureMonths, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, item.tenureMonths, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.tenureMonths)}
                          aria-label="Remove item"
                          className="text-xs text-zinc-400 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono tabular-nums text-sm font-semibold text-zinc-900">
                        {formatMoney(item.monthlyRentLocal * item.quantity, activeArea)}/mo
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-2 border-t border-zinc-200">
                <h3 className="font-display text-sm font-semibold text-zinc-900">
                  Delivery Hub & Schedule
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">City / Country</label>
                    <select
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setPincodeCheckMsg(null);
                      }}
                      className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-rose-600"
                    >
                      {serviceAreas.map((a) => (
                        <option key={a.id} value={a.city}>
                          {a.city} ({a.currency || 'INR'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Pincode / Postal Code</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        maxLength={12}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        onBlur={() => {
                          if (pincode.trim().length >= 3) {
                            handleVerifyPincode();
                          }
                        }}
                        placeholder={activeArea?.postalHint?.match(/\(([^)]+)\)/)?.[1] || '600042'}
                        className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyPincode}
                        className="px-2.5 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        Check
                      </button>
                    </div>
                  </div>
                </div>

                {pincodeCheckMsg ? (
                  <p className={`text-xs flex items-center gap-1.5 ${pincodeServiceable ? 'text-emerald-700' : 'text-amber-700'}`}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{pincodeCheckMsg}</span>
                  </p>
                ) : activeArea?.postalHint ? (
                  <p className="text-[11px] text-zinc-500">
                    Format: {activeArea.postalHint}
                  </p>
                ) : null}

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Full Street / Apartment Address</label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat no, building name, landmark, area"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Preferred Delivery Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
                    <input
                      type="date"
                      required
                      min={getDefaultDeliveryDate()}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>First Month Rent</span>
                  <span className="font-mono tabular-nums text-zinc-900">
                    {formatMoney(monthlySubtotalLocal, activeArea)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Refundable Security Deposit</span>
                  <span className="font-mono tabular-nums text-zinc-900">
                    {formatMoney(depositSubtotalLocal, activeArea)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>
                    Delivery & Setup {activeArea ? `(Free above ${formatFromInr(activeArea.freeDeliveryAbove, activeArea)})` : ''}
                  </span>
                  <span className="font-mono tabular-nums text-zinc-900">
                    {deliveryFeeLocal === 0 ? 'FREE' : formatMoney(deliveryFeeLocal, activeArea)}
                  </span>
                </div>
                {activeArea?.isCrossBorder && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Cross-Border Customs & Handling ({activeArea.country})</span>
                    <span className="font-mono tabular-nums text-zinc-900">
                      {formatMoney(crossBorderFeeLocal, activeArea)}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-zinc-200 flex justify-between font-semibold text-zinc-900">
                  <span>Payable on Delivery / Confirm</span>
                  <span className="font-mono tabular-nums">{formatMoney(dueNowLocal, activeArea)}</span>
                </div>
              </div>

              {error && (
                <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                  {error}
                </div>
              )}
            </form>
          )}
        </div>

        {!confirmedOrder && resolvedItems.length > 0 && (
          <div className="px-6 py-4 border-t border-zinc-200 bg-white">
            {!user ? (
              <button
                type="button"
                onClick={onRequireAuth}
                className="w-full py-3 px-4 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors cursor-pointer"
              >
                Sign In / Register to Schedule Delivery
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full py-3 px-4 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Scheduling Order...'
                  : `Confirm Rental · ${formatMoney(monthlySubtotalLocal, activeArea)}/mo`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
