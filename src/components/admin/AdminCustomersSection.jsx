import { Search } from 'lucide-react';

export function AdminCustomersSection({
  filteredCustomers,
  allCityOptions,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  onUpdateCustomer,
}) {
  return (
    <div className="space-y-5">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
          {['All', 'Active', 'Suspended'].map((st) => (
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
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, email, city..."
            className="pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-rose-600"
          />
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">Customer</th>
              <th className="py-3 px-4 font-medium">Email & Phone</th>
              <th className="py-3 px-4 font-medium">Assigned Hub</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Joined</th>
              <th className="py-3 px-4 text-right font-medium">Account Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-zinc-500">
                  No matching customer accounts found.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer) => {
                const isSuspended = customer.status === 'Suspended';
                const cityOptions = allCityOptions.includes(customer.city)
                  ? allCityOptions
                  : [customer.city, ...allCityOptions];

                return (
                  <tr key={customer.id} className="hover:bg-zinc-50/70">
                    <td className="py-3 px-4 font-medium text-zinc-900">{customer.name}</td>
                    <td className="py-3 px-4 text-xs text-zinc-600">
                      <div>{customer.email}</div>
                      {customer.phone && (
                        <div className="text-zinc-400 font-mono">{customer.phone}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <select
                        aria-label={`Assign hub city for ${customer.name}`}
                        value={customer.city}
                        onChange={(e) =>
                          onUpdateCustomer(
                            customer.id,
                            { city: e.target.value },
                            `Updated ${customer.name}'s hub city to ${e.target.value}.`
                          )
                        }
                        className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white text-zinc-800"
                      >
                        {cityOptions.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                      <span className={isSuspended ? 'text-rose-700' : 'text-emerald-700'}>
                        {isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-zinc-500">
                      {customer.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCustomer(
                            customer.id,
                            { status: isSuspended ? 'Active' : 'Suspended' },
                            isSuspended
                              ? `Reactivated customer account for ${customer.name}.`
                              : `Suspended customer account for ${customer.name}.`
                          )
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                          isSuspended
                            ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                            : 'border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100'
                        }`}
                      >
                        {isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
