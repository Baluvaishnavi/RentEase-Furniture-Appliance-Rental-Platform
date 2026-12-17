import { Search } from 'lucide-react';
import { StatCard } from './AdminSharedUi.jsx';

export function AdminMaintenanceSection({
  tickets,
  filteredTickets,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  onQuickTicketStatus,
  onOpenTicketEdit,
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Open (Unassigned)"
          value={tickets.filter((t) => t.status === 'Open').length}
          valueClass="text-rose-700"
        />
        <StatCard
          label="Technician Assigned"
          value={tickets.filter((t) => t.status === 'Technician Assigned').length}
          valueClass="text-amber-700"
        />
        <StatCard
          label="Resolved"
          value={tickets.filter((t) => t.status === 'Resolved').length}
          valueClass="text-emerald-700"
        />
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
          {['All', 'Open', 'Technician Assigned', 'Resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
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
            placeholder="Search ticket, customer, product..."
            className="pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-rose-600"
          />
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">Ticket</th>
              <th className="py-3 px-4 font-medium">Customer & Slot</th>
              <th className="py-3 px-4 font-medium">Product & Issue</th>
              <th className="py-3 px-4 font-medium">Assigned Tech</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 text-right font-medium">Dispatch</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-zinc-500">
                  No maintenance tickets match this filter.
                </td>
              </tr>
            ) : (
              filteredTickets.map((t) => (
                <tr key={t.id} className="hover:bg-zinc-50/70">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-zinc-900">{t.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-zinc-900">{t.customerName}</div>
                    <div className="text-xs text-zinc-500">
                      {t.city} · {t.preferredSlot}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-zinc-900">
                      {t.productName} · <span className="text-zinc-600">{t.issueType}</span>
                    </div>
                    <div className="text-xs text-zinc-500 max-w-xs">{t.description}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-700">
                    <div className="font-medium text-zinc-900">{t.technicianName}</div>
                    {t.resolutionNotes && (
                      <div className="text-zinc-500 max-w-[200px] truncate">{t.resolutionNotes}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ticket ${t.id}`}
                      value={t.status}
                      onChange={(e) => onQuickTicketStatus(t, e.target.value)}
                      className={`px-2.5 py-1.5 text-xs font-medium border border-zinc-300 rounded-lg bg-white ${
                        t.status === 'Resolved'
                          ? 'text-emerald-700'
                          : t.status === 'Technician Assigned'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      <option value="Open">Open</option>
                      <option value="Technician Assigned">Technician Assigned</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenTicketEdit(t)}
                      className="px-2.5 py-1 text-xs font-medium text-zinc-700 border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                    >
                      Assign / Notes
                    </button>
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
