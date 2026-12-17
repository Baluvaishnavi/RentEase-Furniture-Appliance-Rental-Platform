import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { StatCard } from './AdminSharedUi.jsx';

export function AdminOverviewSection({
  overview,
  attentionItems,
  onNavigate,
  onFilterOrders,
  onFilterTickets,
}) {
  const { kpis } = overview;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Active Rentals" value={kpis.activeRentals} />
        <StatCard
          label="Monthly Recurring Rev"
          value={`₹${kpis.mrr.toLocaleString('en-IN')}`}
        />
        <StatCard label="Fleet Utilization" value={`${kpis.utilizationRate}%`} />
        <StatCard
          label="Customer Retention"
          value={`${kpis.retentionRate}%`}
          valueClass="text-emerald-700"
        />
        <StatCard label="Avg Resolution Time" value={`${kpis.avgResolutionHours} hrs`} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Resale Revenue"
          value={`₹${(kpis.resaleRevenueInr || 0).toLocaleString('en-IN')}`}
          onClick={() => onNavigate('resale')}
        />
        <StatCard
          label="Cross-Border Orders"
          value={kpis.crossBorderOrdersCount || 0}
          onClick={() => {
            onFilterOrders('All');
            onNavigate('orders');
          }}
        />
        <StatCard
          label="Open Tickets"
          value={kpis.openTickets}
          valueClass={kpis.openTickets > 0 ? 'text-amber-700' : 'text-zinc-900'}
          onClick={() => {
            onFilterTickets('Open');
            onNavigate('maintenance');
          }}
        />
        <StatCard
          label="Disputed Claims"
          value={kpis.disputedClaims}
          valueClass={kpis.disputedClaims > 0 ? 'text-rose-700' : 'text-zinc-900'}
          onClick={() => {
            onFilterOrders('Disputed');
            onNavigate('orders');
          }}
        />
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Needs Attention</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Tasks waiting on operations action across deliveries, maintenance, and stock
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs text-zinc-500">
            {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {attentionItems.length === 0 ? (
          <div className="p-6 flex items-center gap-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>All operations nominal — no pending escalations or low-stock warnings.</span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200">
            {attentionItems.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-zinc-50/70"
              >
                <div>
                  <div className="text-sm font-medium text-zinc-900">{item.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{item.detail}</div>
                </div>
                <button
                  type="button"
                  onClick={item.onClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 border border-zinc-300 hover:bg-zinc-100 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 text-sm font-semibold text-zinc-900">
            Active MRR by Hub City
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="py-2.5 px-5 text-left font-medium">City</th>
                <th className="py-2.5 px-5 text-right font-medium">Orders</th>
                <th className="py-2.5 px-5 text-right font-medium">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {kpis.cityBreakdown.map((c) => (
                <tr key={c.city}>
                  <td className="py-2.5 px-5 font-medium text-zinc-900">{c.city}</td>
                  <td className="py-2.5 px-5 text-right font-mono tabular-nums text-zinc-700">
                    {c.orders}
                  </td>
                  <td className="py-2.5 px-5 text-right font-mono tabular-nums font-medium text-zinc-900">
                    ₹{c.mrr.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 text-sm font-semibold text-zinc-900">
            Category Mix
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="py-2.5 px-5 text-left font-medium">Category</th>
                <th className="py-2.5 px-5 text-right font-medium">Units Rented</th>
                <th className="py-2.5 px-5 text-right font-medium">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {kpis.categoryBreakdown.map((cat) => (
                <tr key={cat.category}>
                  <td className="py-2.5 px-5 font-medium text-zinc-900">{cat.category}</td>
                  <td className="py-2.5 px-5 text-right font-mono tabular-nums text-zinc-700">
                    {cat.unitsRented}
                  </td>
                  <td className="py-2.5 px-5 text-right font-mono tabular-nums font-medium text-zinc-900">
                    ₹{cat.mrr.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
