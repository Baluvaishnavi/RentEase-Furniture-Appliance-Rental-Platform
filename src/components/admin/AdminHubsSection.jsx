import { Plus } from 'lucide-react';

export function AdminHubsSection({ serviceAreas, onOpenAddHub, onToggleArea }) {
  return (
    <div className="space-y-5">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Active & Paused Service Hubs ({serviceAreas.length})
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Control storefront cities, local currency conversion rates, delivery fees, and cross-border duties.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddHub}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Service Hub</span>
        </button>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">City & Country</th>
              <th className="py-3 px-4 font-medium">Fulfillment Hub</th>
              <th className="py-3 px-4 font-medium">Postal Prefixes</th>
              <th className="py-3 px-4 font-medium">Currency / FX</th>
              <th className="py-3 px-4 text-right font-medium">Delivery / Duty</th>
              <th className="py-3 px-4 text-right font-medium">SLA</th>
              <th className="py-3 px-4 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {serviceAreas.map((area) => (
              <tr key={area.id} className="hover:bg-zinc-50/70">
                <td className="py-3 px-4">
                  <div className="font-medium text-zinc-900">{area.city}</div>
                  <div className="text-xs text-zinc-500">
                    {area.country || 'India'}
                    {area.isCrossBorder ? ' · Cross-Border' : ''}
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-zinc-700">{area.hubName}</td>
                <td className="py-3 px-4 font-mono text-xs text-zinc-500">
                  {(area.pincodePrefixes || []).join(', ') || 'All'}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-xs text-zinc-700">
                  {area.currency || 'INR'} ({area.exchangeRateFromInr || 1})
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                  ₹{area.deliveryFee} / ₹{area.crossBorderFeeInr || 0}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{area.slaDays}d</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleArea(area.id, !area.active)}
                    className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                      area.active
                        ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        : 'border-zinc-300 text-zinc-600 bg-zinc-50 hover:bg-zinc-100'
                    }`}
                  >
                    {area.active ? 'Active' : 'Paused'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
