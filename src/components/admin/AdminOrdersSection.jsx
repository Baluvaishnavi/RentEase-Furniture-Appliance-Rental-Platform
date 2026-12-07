import { Search } from 'lucide-react';
import { getOrderTone } from './adminHelpers.js';
import { StatCard } from './AdminSharedUi.jsx';

const ORDER_STATUSES = [
  'All',
  'Scheduled',
  'Out for Delivery',
  'Active',
  'Extension Requested',
  'Pickup Scheduled',
  'Returned',
  'Disputed',
];

export function AdminOrdersSection({
  orders,
  filteredOrders,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  onOrderStatusChange,
  onOpenClaimModal,
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Rental Orders" value={orders.length} />
        <StatCard
          label="Active / Scheduled"
          value={orders.filter((o) => o.status === 'Active' || o.status === 'Scheduled').length}
          valueClass="text-emerald-700"
        />
        <StatCard
          label="Pickup Scheduled"
          value={orders.filter((o) => o.status === 'Pickup Scheduled').length}
          valueClass="text-amber-700"
        />
        <StatCard
          label="Disputed Claims"
          value={orders.filter((o) => o.status === 'Disputed').length}
          valueClass="text-rose-700"
        />
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg">
          {ORDER_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(st)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search order ID, customer, city..."
            className="pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-rose-600"
          />
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Customer & Hub</th>
              <th className="py-3 px-4 text-right font-medium">Monthly</th>
              <th className="py-3 px-4 font-medium">Plan Dates</th>
              <th className="py-3 px-4 font-medium">Fulfillment Status</th>
              <th className="py-3 px-4 text-right font-medium">Damage Claim</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-zinc-500">
                  No orders match the selected filter.
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-zinc-50/70">
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-semibold text-zinc-900">{o.id}</div>
                    <div className="text-xs text-zinc-500 truncate max-w-[200px]">
                      {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-zinc-900">{o.customerName}</div>
                    <div className="text-xs text-zinc-500">
                      {o.city}
                      {o.country && o.country !== 'India' ? `, ${o.country}` : ''} · {o.pincode}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium whitespace-nowrap">
                    {o.currencySymbol || '₹'}
                    {o.monthlyTotal.toLocaleString('en-US')}/mo
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-zinc-600 whitespace-nowrap">
                    <div>Start {o.deliveryDate}</div>
                    <div className="text-zinc-400">End {o.endDate}</div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for order ${o.id}`}
                      value={o.status}
                      onChange={(e) => onOrderStatusChange(o.id, e.target.value)}
                      className={`px-2.5 py-1.5 text-xs font-medium border border-zinc-300 rounded-lg bg-white ${getOrderTone(
                        o.status
                      )}`}
                    >
                      {ORDER_STATUSES.filter((s) => s !== 'All').map((statusOpt) => (
                        <option key={statusOpt} value={statusOpt}>
                          {statusOpt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right text-xs whitespace-nowrap">
                    <div className="inline-flex items-center gap-2.5">
                      <span
                        className={`font-mono tabular-nums font-medium ${
                          o.damageClaimAmount > 0 ? 'text-rose-700' : 'text-zinc-500'
                        }`}
                      >
                        ₹{(o.damageClaimAmount || 0).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenClaimModal(o)}
                        className="px-2.5 py-1 text-xs font-medium text-zinc-700 border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                      >
                        {o.damageClaimAmount > 0 ? 'Manage Claim' : 'Log Claim'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
