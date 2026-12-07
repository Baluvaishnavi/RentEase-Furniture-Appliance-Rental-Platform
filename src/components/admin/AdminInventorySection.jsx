import { Pencil, Search, Sparkles, Trash2 } from 'lucide-react';
import { ProductVisual } from '../ProductVisual.jsx';
import { StatCard } from './AdminSharedUi.jsx';

export function AdminInventorySection({
  inventorySummary,
  filteredInventory,
  allCityOptions,
  categoryFilter,
  onCategoryFilterChange,
  cityFilter,
  onCityFilterChange,
  stockFilter,
  onStockFilterChange,
  search,
  onSearchChange,
  onOpenAiPricing,
  onRestockUnit,
  onOpenResale,
  onOpenEdit,
  onToggleVisibility,
  onRequestDelete,
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Catalog SKUs" value={inventorySummary.totalSkus} />
        <StatCard
          label="Units Ready in Hub"
          value={inventorySummary.availableUnits}
          valueClass="text-emerald-700"
        />
        <StatCard label="Units Rented Out" value={inventorySummary.rentedUnits} />
        <StatCard
          label="Low Stock Alerts (≤ 2)"
          value={inventorySummary.lowStockCount}
          valueClass={inventorySummary.lowStockCount > 0 ? 'text-amber-700' : 'text-zinc-900'}
        />
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
          {['All', 'Furniture', 'Appliances', 'Combos'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryFilterChange(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={stockFilter}
            onChange={(e) => onStockFilterChange(e.target.value)}
            aria-label="Filter inventory by stock status"
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-300 rounded-lg text-zinc-700"
          >
            <option value="All">All Stock States</option>
            <option value="low">Low Stock (≤ 2)</option>
            <option value="hidden">Hidden from Storefront</option>
          </select>

          <select
            value={cityFilter}
            onChange={(e) => onCityFilterChange(e.target.value)}
            aria-label="Filter inventory by city"
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-300 rounded-lg text-zinc-700"
          >
            <option value="All">All Cities</option>
            {allCityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name or SKU..."
              className="pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg w-52 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">Item</th>
              <th className="py-3 px-4 font-medium">Category & Plans</th>
              <th className="py-3 px-4 font-medium">Hubs</th>
              <th className="py-3 px-4 text-right font-medium">Rent / Deposit</th>
              <th className="py-3 px-4 text-right font-medium">Available / Total</th>
              <th className="py-3 px-4 font-medium">Visibility</th>
              <th className="py-3 px-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredInventory.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-zinc-500">
                  No matching furniture or appliances found. Clear filters or click "Add Furniture".
                </td>
              </tr>
            ) : (
              filteredInventory.map((p) => {
                const rentedOut = Math.max(0, p.stockTotal - p.stockAvailable);
                const stockTone =
                  p.stockAvailable === 0
                    ? 'text-rose-700'
                    : p.stockAvailable <= 2
                      ? 'text-amber-700'
                      : 'text-emerald-700';

                return (
                  <tr key={p.id} className="hover:bg-zinc-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-md overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0">
                          <ProductVisual
                            imageUrl={p.imageUrl}
                            visualKey={p.visualKey}
                            name={p.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-900">{p.name}</div>
                          <div className="font-mono text-[11px] text-zinc-500 truncate max-w-[180px]">
                            {p.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-medium text-zinc-800">
                        {p.category} · {p.subCategory}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                        {(p.tenureOptions || [3, 6, 12, 24]).join('/')} mo plans
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-zinc-600 max-w-[170px]">
                      {p.cities.join(', ')}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="font-mono tabular-nums font-medium text-zinc-900">
                        ₹{p.baseMonthlyRent12.toLocaleString('en-IN')}/mo
                      </div>
                      <div className="font-mono tabular-nums text-[11px] text-zinc-500">
                        ₹{p.securityDeposit.toLocaleString('en-IN')} dep
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="font-mono tabular-nums font-semibold text-zinc-900">
                        <span className={stockTone}>{p.stockAvailable}</span> / {p.stockTotal}
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono tabular-nums">
                        {rentedOut} out
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleVisibility(p)}
                        className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                          p.active
                            ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                            : 'border-zinc-300 text-zinc-600 bg-zinc-50 hover:bg-zinc-100'
                        }`}
                      >
                        {p.active ? 'Listed' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenAiPricing(p)}
                          title="AI Dynamic Pricing"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200 bg-rose-50/70 hover:bg-rose-100 rounded cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>AI Price</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRestockUnit(p)}
                          title="Add +1 unit to warehouse stock"
                          className="px-2 py-1 text-xs font-mono border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenResale(p)}
                          title="List returned unit in Resale Store"
                          className="px-2 py-1 text-xs border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                        >
                          Resale
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(p)}
                          title="Edit item details"
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 text-zinc-600 hover:text-zinc-900 border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(p)}
                          title="Delete item"
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 text-rose-600 hover:text-rose-700 border border-rose-200 rounded hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
