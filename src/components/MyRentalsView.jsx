import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  LogOut,
  PackageCheck,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { ModalShell, StatCard } from './admin/AdminSharedUi.jsx';

const ORDER_STATUS_HELP = {
  Scheduled: 'Delivery and setup scheduled with your local hub.',
  'Out for Delivery': 'Dispatch team is on the way to your address.',
  Active: 'Active subscription · free maintenance and swap coverage included.',
  'Extension Requested': 'Extension recorded · updated end date applied.',
  'Pickup Scheduled': 'Return pickup queued with your local fulfillment hub.',
  Disputed: 'Under inspection review by operations support.',
  Returned: 'Returned and closed.',
};

function getOrderStatusTone(status) {
  if (status === 'Active' || status === 'Scheduled') return 'text-emerald-700';
  if (status === 'Disputed') return 'text-rose-700';
  if (status === 'Returned') return 'text-zinc-500';
  return 'text-amber-700';
}

function isUnauthorized(err) {
  return Boolean(err && typeof err === 'object' && err.status === 401);
}

export function MyRentalsView({
  user,
  token,
  onOpenAuth,
  onLogout,
  onBrowseCatalog,
}) {
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [resaleOrders, setResaleOrders] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);

  const [extendModalOrder, setExtendModalOrder] = useState(null);
  const [extendMonths, setExtendMonths] = useState(3);
  const [pickupModalOrder, setPickupModalOrder] = useState(null);

  const [ticketModalOrder, setTicketModalOrder] = useState(null);
  const [ticketProduct, setTicketProduct] = useState('');
  const [issueType, setIssueType] = useState('Repair');
  const [preferredSlot, setPreferredSlot] = useState('Morning (9 AM - 12 PM)');
  const [description, setDescription] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  function showFeedback(msg) {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  function handleRequestError(err, fallback) {
    if (isUnauthorized(err)) {
      onLogout();
      return;
    }
    setError(err instanceof Error ? err.message : fallback);
  }

  async function loadMyRentals() {
    if (!token || !user || user.role !== 'customer') return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMyRentals(token);
      setOrders(data.orders || []);
      setTickets(data.tickets || []);
      setResaleOrders(data.resaleOrders || []);
    } catch (err) {
      handleRequestError(err, 'Could not load rentals.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyRentals();
  }, [token, user?.id]);

  const activeOrders = useMemo(() => orders.filter((o) => o.status !== 'Returned'), [orders]);
  const historyOrders = useMemo(() => orders.filter((o) => o.status === 'Returned'), [orders]);
  const openTicketsCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Resolved').length,
    [tickets]
  );

  const monthlySpendSummary = useMemo(() => {
    if (activeOrders.length === 0) return '₹0/mo';
    const currencies = [...new Set(activeOrders.map((o) => o.currencySymbol || '₹'))];
    if (currencies.length === 1) {
      const total = activeOrders.reduce((sum, o) => sum + (Number(o.monthlyTotal) || 0), 0);
      return `${currencies[0]}${total.toLocaleString('en-US')}/mo`;
    }
    const totalInr = activeOrders.reduce(
      (sum, o) => sum + (Number(o.monthlyTotalInr ?? o.monthlyTotal) || 0),
      0
    );
    return `₹${totalInr.toLocaleString('en-IN')}/mo`;
  }, [activeOrders]);

  if (!user || !token || user.role !== 'customer') {
    const isAdminSession = Boolean(user && user.role === 'admin');
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-zinc-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            {isAdminSession ? 'Customer Account Required' : 'Manage Your Rentals & Orders'}
          </h1>
          <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
            {isAdminSession
              ? 'You are currently signed in as Operations Admin. Sign out first, then sign in with a customer account to view personal rental orders and maintenance requests.'
              : 'Sign in or create a customer account to track active rentals, extend your tenure, request repairs or relocation, and view resale purchases.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {isAdminSession ? (
              <button
                type="button"
                onClick={onLogout}
                className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
              >
                Sign Out of Admin
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer whitespace-nowrap"
              >
                Sign In / Register
              </button>
            )}
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-5 py-2.5 text-sm font-medium text-zinc-700 border border-zinc-300 hover:border-zinc-400 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Explore Catalog
            </button>
          </div>
        </div>
      </main>
    );
  }

  async function handleConfirmExtend(e) {
    e.preventDefault();
    if (!token || !extendModalOrder) return;
    setError(null);
    setActionBusyId(extendModalOrder.id);
    try {
      const res = await api.performRentalAction(token, extendModalOrder.id, {
        action: 'extend',
        extraMonths: extendMonths,
      });
      setOrders((prev) => prev.map((o) => (o.id === extendModalOrder.id ? res.order : o)));
      showFeedback(
        `Extended ${extendModalOrder.id} by ${extendMonths} months (new end date: ${res.order.endDate}).`
      );
      setExtendModalOrder(null);
    } catch (err) {
      handleRequestError(err, 'Unable to extend tenure.');
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleConfirmPickup() {
    if (!token || !pickupModalOrder) return;
    setError(null);
    setActionBusyId(pickupModalOrder.id);
    try {
      const res = await api.performRentalAction(token, pickupModalOrder.id, {
        action: 'schedule_pickup',
      });
      setOrders((prev) => prev.map((o) => (o.id === pickupModalOrder.id ? res.order : o)));
      showFeedback(`Return pickup scheduled for order ${pickupModalOrder.id}.`);
      setPickupModalOrder(null);
    } catch (err) {
      handleRequestError(err, 'Unable to schedule pickup.');
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleCreateTicket(e) {
    e.preventDefault();
    if (!token || !ticketModalOrder) return;
    setError(null);
    setSubmittingTicket(true);
    try {
      const res = await api.createMaintenanceTicket(token, {
        orderId: ticketModalOrder.id,
        productName: ticketProduct || ticketModalOrder.items[0]?.productName || 'Rental Item',
        issueType,
        description,
        preferredSlot,
      });
      setTickets((prev) => [res.ticket, ...prev]);
      setTicketModalOrder(null);
      setDescription('');
      setTab('tickets');
      showFeedback(`Support ticket ${res.ticket.id} submitted.`);
    } catch (err) {
      handleRequestError(err, 'Could not submit maintenance ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  }

  const displayedOrders = tab === 'active' ? activeOrders : historyOrders;
  const tabOptions = [
    { id: 'active', label: `Active Rentals (${activeOrders.length})` },
    { id: 'tickets', label: `Support Tickets (${tickets.length})` },
    { id: 'resale', label: `Resale Purchases (${resaleOrders.length})` },
    { id: 'history', label: `Past Rentals (${historyOrders.length})` },
  ];

  return (
    <main className="bg-zinc-50/70 min-h-[calc(100vh-64px)] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-zinc-500">Customer Dashboard</div>
            <h1 className="font-display text-2xl font-bold text-zinc-900 mt-0.5">
              Welcome back, {user.name}
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              {user.email} · Hub City: {user.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Browse Catalog
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Monthly Plan Total" value={monthlySpendSummary} />
          <StatCard label="Active Rental Orders" value={activeOrders.length} />
          <StatCard
            label="Open Support Tickets"
            value={openTicketsCount}
            valueClass={openTicketsCount > 0 ? 'text-amber-700' : 'text-zinc-900'}
          />
          <StatCard label="Resale Purchases" value={resaleOrders.length} />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70 rounded-lg w-fit">
          {tabOptions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {feedbackMsg && (
          <div
            role="status"
            className="p-3 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between gap-3"
          >
            <span>{feedbackMsg}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              aria-label="Dismiss notification"
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="animate-pulse space-y-3 pb-4 border-b border-zinc-100 last:border-b-0 last:pb-0"
              >
                <div className="h-4 bg-zinc-200 rounded w-1/3" />
                <div className="h-5 bg-zinc-200 rounded w-2/3" />
                <div className="h-8 bg-zinc-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : tab === 'resale' ? (
          resaleOrders.length === 0 ? (
            <div className="p-10 bg-white border border-zinc-200 rounded-xl text-center space-y-2">
              <p className="font-display text-base font-semibold text-zinc-900">
                No certified resale purchases yet
              </p>
              <p className="text-sm text-zinc-600">
                Visit the Resale Store to buy inspected second-hand furniture & appliances with warranty.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
                  <tr>
                    <th className="py-3 px-4 font-medium">Order ID</th>
                    <th className="py-3 px-4 font-medium">Item & Condition</th>
                    <th className="py-3 px-4 font-medium">Delivery City</th>
                    <th className="py-3 px-4 text-right font-medium">Amount Paid</th>
                    <th className="py-3 px-4 font-medium">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {resaleOrders.map((ro) => (
                    <tr key={ro.id} className="hover:bg-zinc-50/60">
                      <td className="py-3 px-4 font-mono text-xs text-zinc-900">{ro.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-zinc-900">{ro.itemName}</div>
                        <div className="text-xs text-zinc-500">
                          {ro.conditionGrade} · {ro.warrantyMonths} mo warranty
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        {ro.city} ({ro.pincode})
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-zinc-900">
                        {ro.currencySymbol || '₹'}
                        {ro.totalAmountLocal.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-emerald-700">{ro.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'tickets' ? (
          tickets.length === 0 ? (
            <div className="p-10 bg-white border border-zinc-200 rounded-xl text-center space-y-2">
              <p className="font-display text-base font-semibold text-zinc-900">
                No maintenance requests yet
              </p>
              <p className="text-sm text-zinc-600">
                Need a repair, deep clean, or intra-city relocation? Raise a request from any active rental.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
                  <tr>
                    <th className="py-3 px-4 font-medium">Ticket</th>
                    <th className="py-3 px-4 font-medium">Item & Slot</th>
                    <th className="py-3 px-4 font-medium">Type</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Technician & Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-zinc-50/60">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-zinc-900">
                        {t.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-zinc-900">{t.productName}</div>
                        <div className="text-xs text-zinc-500 font-mono">
                          {t.orderId} · {t.preferredSlot}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-700">{t.issueType}</td>
                      <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                        <span
                          className={
                            t.status === 'Resolved'
                              ? 'text-emerald-700'
                              : t.status === 'Technician Assigned'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        <div className="font-medium text-zinc-800">{t.technicianName}</div>
                        {t.resolutionNotes && (
                          <div className="mt-0.5 text-zinc-500">{t.resolutionNotes}</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : displayedOrders.length === 0 ? (
          <div className="p-10 bg-white border border-zinc-200 rounded-xl text-center space-y-3">
            <p className="font-display text-base font-semibold text-zinc-900">
              {tab === 'active' ? 'No active rentals yet' : 'No completed rentals in your history'}
            </p>
            <p className="text-sm text-zinc-600">
              Browse the catalog and schedule doorstep delivery in under two minutes.
            </p>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              Browse Furniture & Appliances
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedOrders.map((order) => {
              const sym = order.currencySymbol || '₹';
              const canExtend =
                order.status !== 'Returned' &&
                order.status !== 'Disputed' &&
                order.status !== 'Pickup Scheduled';
              const canSchedulePickup =
                order.status !== 'Returned' && order.status !== 'Pickup Scheduled';

              return (
                <div key={order.id} className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-zinc-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <span className="font-mono font-semibold text-zinc-900">{order.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {order.city}
                          {order.country && order.country !== 'India' ? `, ${order.country}` : ''} ({order.pincode})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Ends {order.endDate}</span>
                      </div>
                      <div className="text-sm text-zinc-700 mt-1">{order.address}</div>
                      <div className="text-xs text-zinc-500 mt-1">
                        {ORDER_STATUS_HELP[order.status] || ''}
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="font-mono tabular-nums text-base font-semibold text-zinc-900">
                        {sym}
                        {order.monthlyTotal.toLocaleString('en-US')}/mo
                      </div>
                      <div
                        className={`text-xs font-medium inline-flex items-center gap-1 mt-0.5 ${getOrderStatusTone(
                          order.status
                        )}`}
                      >
                        {order.status === 'Disputed' ? (
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{order.status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-100">
                    {order.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.tenureMonths}`}
                        className="py-2 flex items-center justify-between text-sm"
                      >
                        <span className="text-zinc-900 font-medium">
                          {item.productName}{' '}
                          <span className="text-zinc-500 font-normal">
                            × {item.quantity} ({item.tenureMonths} mo)
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-zinc-700">
                          {sym}
                          {(item.monthlyRent * item.quantity).toLocaleString('en-US')}/mo
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.damageClaimAmount > 0 && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center justify-between gap-2">
                      <span>
                        Inspection / Claim Note: {order.damageNotes || 'Under review by operations'}
                      </span>
                      <span className="font-mono tabular-nums font-semibold shrink-0">
                        {sym}
                        {order.damageClaimAmount.toLocaleString('en-US')}
                      </span>
                    </div>
                  )}

                  {order.status !== 'Returned' && (
                    <div className="pt-3 border-t border-zinc-200 flex flex-wrap items-center gap-2.5">
                      {canExtend && (
                        <button
                          type="button"
                          disabled={actionBusyId === order.id}
                          onClick={() => {
                            setExtendMonths(3);
                            setExtendModalOrder(order);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-300 hover:bg-zinc-50 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Extend Tenure</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setTicketModalOrder(order);
                          setTicketProduct(order.items[0]?.productName ?? '');
                          setIssueType('Repair');
                          setPreferredSlot('Morning (9 AM - 12 PM)');
                          setDescription('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-300 hover:bg-zinc-50 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Request Repair / Relocation</span>
                      </button>
                      {canSchedulePickup && (
                        <button
                          type="button"
                          disabled={actionBusyId === order.id}
                          onClick={() => setPickupModalOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Schedule Return Pickup</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {extendModalOrder && (
        <ModalShell
          title={`Extend Rental · ${extendModalOrder.id}`}
          titleId="extend-modal-title"
          onClose={() => setExtendModalOrder(null)}
          maxWidth="max-w-sm"
        >
          <form onSubmit={handleConfirmExtend} className="p-5 space-y-4">
            <p className="text-xs text-zinc-600">
              Current end date:{' '}
              <span className="font-mono font-medium text-zinc-900">{extendModalOrder.endDate}</span>
              . Choose how many months to add at your existing monthly rate:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[3, 6, 12].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setExtendMonths(m)}
                  className={`py-2.5 text-xs font-mono font-medium rounded-lg border cursor-pointer ${
                    extendMonths === m
                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  +{m} months
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setExtendModalOrder(null)}
                className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === extendModalOrder.id}
                className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {actionBusyId === extendModalOrder.id ? 'Updating...' : `Confirm +${extendMonths} mo`}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {pickupModalOrder && (
        <ModalShell
          title="Schedule Return Pickup"
          titleId="pickup-modal-title"
          onClose={() => setPickupModalOrder(null)}
          maxWidth="max-w-sm"
        >
          <div className="p-5 space-y-4">
            <p className="text-xs text-zinc-600 leading-relaxed">
              Confirm return pickup for order{' '}
              <span className="font-mono font-semibold text-zinc-900">{pickupModalOrder.id}</span>{' '}
              at <span className="text-zinc-900">{pickupModalOrder.address}</span>. Your refundable
              deposit will be processed after hub inspection.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPickupModalOrder(null)}
                className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
              >
                Keep Rental
              </button>
              <button
                type="button"
                disabled={actionBusyId === pickupModalOrder.id}
                onClick={handleConfirmPickup}
                className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {actionBusyId === pickupModalOrder.id ? 'Scheduling...' : 'Confirm Pickup'}
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {ticketModalOrder && (
        <ModalShell
          title={`Support Request · ${ticketModalOrder.id}`}
          titleId="support-modal-title"
          onClose={() => setTicketModalOrder(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Item</label>
              <select
                value={ticketProduct}
                onChange={(e) => setTicketProduct(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
              >
                {ticketModalOrder.items.map((i) => (
                  <option key={`${i.productId}-${i.tenureMonths}`} value={i.productName}>
                    {i.productName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Request Type</label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
                >
                  <option value="Repair">Repair</option>
                  <option value="Replacement">Replacement</option>
                  <option value="Relocation">City Relocation</option>
                  <option value="Inspection">Inspection</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Preferred Slot
                </label>
                <select
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
                >
                  <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                  <option value="Afternoon (2 PM - 5 PM)">Afternoon (2 PM - 5 PM)</option>
                  <option value="Evening (5 PM - 8 PM)">Evening (5 PM - 8 PM)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Describe Issue or New Address
              </label>
              <textarea
                required
                minLength={6}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share symptoms or relocation destination details..."
                className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={submittingTicket}
              className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {submittingTicket ? 'Submitting...' : 'Submit Support Request'}
            </button>
          </form>
        </ModalShell>
      )}
    </main>
  );
}
