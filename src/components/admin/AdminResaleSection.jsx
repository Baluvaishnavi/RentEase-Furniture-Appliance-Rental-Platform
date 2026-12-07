import { Plus } from 'lucide-react';

export function AdminResaleSection({
  resaleItems,
  resaleOrders,
  onOpenAddResale,
  onToggleResaleActive,
  onUpdateResaleOrderStatus,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 rounded-xl p-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Certified Second-Hand Resale Fleet ({resaleItems.length} SKUs)
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Refurbished and ex-rental items listed for outright buyout across active hubs.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddResale}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>List Resale Unit</span>
        </button>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-3 px-4 font-medium">Refurbished Unit</th>
              <th className="py-3 px-4 font-medium">Grade & Warranty</th>
              <th className="py-3 px-4 text-right font-medium">Resale / MRP</th>
              <th className="py-3 px-4 text-right font-medium">Stock</th>
              <th className="py-3 px-4 text-right font-medium">Listing Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {resaleItems.map((item) => (
              <tr key={item.id} className="hover:bg-zinc-50/70">
                <td className="py-3 px-4">
                  <div className="font-medium text-zinc-900">{item.name}</div>
                  <div className="text-xs text-zinc-500">
                    {item.category} · {item.ageMonths} mo fleet age
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-zinc-700">
                  <span className="font-medium text-emerald-700">{item.conditionGrade}</span> ·{' '}
                  {item.warrantyMonths} mo warranty
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  <div className="font-medium text-zinc-900">
                    ₹{item.resalePriceInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-zinc-400 line-through">
                    ₹{item.originalMrpInr.toLocaleString('en-IN')}
                  </div>
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-900">
                  {item.stockAvailable}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleResaleActive(item)}
                    className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                      item.active
                        ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        : 'border-zinc-300 text-zinc-600 bg-zinc-50 hover:bg-zinc-100'
                    }`}
                  >
                    {item.active ? 'Listed' : 'Paused'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-zinc-200 text-sm font-semibold text-zinc-900">
          Second-Hand Buyout Orders ({resaleOrders.length})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
            <tr>
              <th className="py-2.5 px-4 font-medium">Order</th>
              <th className="py-2.5 px-4 font-medium">Customer & City</th>
              <th className="py-2.5 px-4 font-medium">Item</th>
              <th className="py-2.5 px-4 text-right font-medium">Total</th>
              <th className="py-2.5 px-4 font-medium">Fulfillment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {resaleOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-zinc-500">
                  No second-hand buyout orders placed yet.
                </td>
              </tr>
            ) : (
              resaleOrders.map((ro) => (
                <tr key={ro.id} className="hover:bg-zinc-50/70">
                  <td className="py-2.5 px-4 font-mono text-xs font-semibold text-zinc-900">
                    {ro.id}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-zinc-900">{ro.customerName}</div>
                    <div className="text-xs text-zinc-500">
                      {ro.city} ({ro.pincode})
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-xs text-zinc-800">{ro.itemName}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-medium">
                    {ro.currencySymbol || '₹'}
                    {ro.totalAmountLocal.toLocaleString('en-US')}
                  </td>
                  <td className="py-2.5 px-4">
                    <select
                      aria-label={`Fulfillment status for ${ro.id}`}
                      value={ro.status}
                      onChange={(e) => onUpdateResaleOrderStatus(ro.id, e.target.value)}
                      className="px-2.5 py-1 text-xs border border-zinc-300 rounded-lg bg-white"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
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
