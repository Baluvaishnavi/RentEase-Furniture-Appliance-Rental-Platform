import { useEffect, useState } from 'react';
import { ModalShell } from './AdminSharedUi.jsx';

export function ClaimModal({ order, onClose, onSave, onClear }) {
  const [amount, setAmount] = useState('500');
  const [status, setStatus] = useState('Disputed');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!order) return;
    setAmount(order.damageClaimAmount > 0 ? String(order.damageClaimAmount) : '500');
    setNotes(order.damageNotes || '');
    setStatus(order.damageClaimAmount > 0 ? order.status : 'Disputed');
  }, [order]);

  if (!order) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedAmount = Math.max(0, Number(amount) || 0);
      await onSave(order.id, {
        status,
        damageClaimAmount: parsedAmount,
        damageNotes:
          notes.trim() || (parsedAmount > 0 ? 'Inspection claim recorded' : 'Claim cleared'),
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleClear() {
    setSaving(true);
    try {
      await onClear(order);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title={`Damage & Inspection Claim · ${order.id}`}
      titleId="claim-modal-title"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Claim Amount (₹)</label>
            <input
              type="number"
              required
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Order Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Disputed">Disputed</option>
              <option value="Active">Active</option>
              <option value="Pickup Scheduled">Pickup Scheduled</option>
              <option value="Returned">Returned</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Inspection Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe surface wear, repair estimate, or resolution..."
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-200">
          {order.damageClaimAmount > 0 ? (
            <button
              type="button"
              disabled={saving}
              onClick={handleClear}
              className="px-3.5 py-2 text-xs font-medium text-emerald-700 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
            >
              Clear Claim (₹0)
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Claim'}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

export function TicketDispatchModal({ ticket, onClose, onSave }) {
  const [status, setStatus] = useState('Technician Assigned');
  const [techName, setTechName] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!ticket) return;
    setStatus(ticket.status);
    setTechName(
      ticket.technicianName === 'Pending Dispatch'
        ? 'Aravind N. (Field Tech)'
        : ticket.technicianName
    );
    setNotes(ticket.resolutionNotes || '');
  }, [ticket]);

  if (!ticket) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(ticket.id, {
        status,
        technicianName: techName.trim() || ticket.technicianName,
        resolutionNotes: notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title={`Dispatch Technician · ${ticket.id}`}
      titleId="ticket-edit-title"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-600 space-y-1">
          <div className="font-medium text-zinc-900">
            {ticket.productName} ({ticket.issueType})
          </div>
          <div>{ticket.description}</div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
          >
            <option value="Open">Open</option>
            <option value="Technician Assigned">Technician Assigned</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Assigned Technician
          </label>
          <input
            type="text"
            required
            value={techName}
            onChange={(e) => setTechName(e.target.value)}
            placeholder="e.g. Aravind N. (Field Tech)"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Resolution / Visit Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Parts replaced, inspection summary, or visit feedback..."
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Dispatch Update'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function AddHubModal({ open, onClose, onCreate }) {
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [currency, setCurrency] = useState('INR');
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [exchangeRate, setExchangeRate] = useState('1');
  const [hubName, setHubName] = useState('');
  const [prefixes, setPrefixes] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('399');
  const [crossBorderFee, setCrossBorderFee] = useState('0');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCity('');
    setCountry('India');
    setCurrency('INR');
    setCurrencySymbol('₹');
    setExchangeRate('1');
    setHubName('');
    setPrefixes('');
    setDeliveryFee('399');
    setCrossBorderFee('0');
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const isDomestic = country.trim().toLowerCase() === 'india';
      await onCreate({
        city,
        country: country || 'India',
        currency: currency || 'INR',
        currencySymbol: currencySymbol || '₹',
        exchangeRateFromInr: Number(exchangeRate) || 1,
        hubName,
        pincodePrefixes: prefixes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        deliveryFee: Number(deliveryFee) || 399,
        crossBorderFeeInr: Number(crossBorderFee) || 0,
        freeDeliveryAbove: isDomestic ? 1500 : 3000,
        slaDays: isDomestic ? 2 : 4,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title="Add City Service Hub"
      titleId="add-hub-title"
      onClose={onClose}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">City Name</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Toronto"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Country</label>
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. India or Canada"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Fulfillment Hub Name
            </label>
            <input
              type="text"
              required
              value={hubName}
              onChange={(e) => setHubName(e.target.value)}
              placeholder="e.g. Downtown Logistics Center"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Postal Prefixes</label>
            <input
              type="text"
              value={prefixes}
              onChange={(e) => setPrefixes(e.target.value)}
              placeholder="e.g. M5V, M4W"
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Currency Code</label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="INR, SGD, AED"
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Currency Symbol</label>
            <input
              type="text"
              value={currencySymbol}
              onChange={(e) => setCurrencySymbol(e.target.value)}
              placeholder="₹, S$, AED"
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">FX Rate from 1 INR</label>
            <input
              type="number"
              step="0.001"
              value={exchangeRate}
              onChange={(e) => setExchangeRate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Delivery Fee (INR)</label>
            <input
              type="number"
              min={0}
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Cross-Border Duty (INR)
            </label>
            <input
              type="number"
              min={0}
              value={crossBorderFee}
              onChange={(e) => setCrossBorderFee(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? 'Adding Hub...' : 'Create Service Hub'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
