import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Box,
  Download,
  LogOut,
  MapPin,
  Plus,
  Shield,
  Tag,
  Truck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { exportOperationsCsv } from './admin/adminHelpers.js';
import { AdminOverviewSection } from './admin/AdminOverviewSection.jsx';
import { AdminInventorySection } from './admin/AdminInventorySection.jsx';
import { AdminOrdersSection } from './admin/AdminOrdersSection.jsx';
import { AdminMaintenanceSection } from './admin/AdminMaintenanceSection.jsx';
import { AdminResaleSection } from './admin/AdminResaleSection.jsx';
import { AdminHubsSection } from './admin/AdminHubsSection.jsx';
import { AdminCustomersSection } from './admin/AdminCustomersSection.jsx';
import {
  AddProductModal,
  AddResaleModal,
  AiPricingModal,
  DeleteProductModal,
  EditProductModal,
} from './admin/AdminProductModals.jsx';
import {
  AddHubModal,
  ClaimModal,
  TicketDispatchModal,
} from './admin/AdminOperationsModals.jsx';

const SECTION_META = {
  overview: { breadcrumb: 'Operations / Overview', title: 'Business Overview' },
  inventory: { breadcrumb: 'Operations / Inventory', title: 'Furniture & Appliance Catalog' },
  orders: { breadcrumb: 'Operations / Orders & Claims', title: 'Rental Orders & Claims' },
  maintenance: { breadcrumb: 'Operations / Maintenance', title: 'Maintenance & Relocation Queue' },
  resale: { breadcrumb: 'Operations / Resale Store', title: 'Certified Second-Hand Resale' },
  areas: { breadcrumb: 'Operations / Service Hubs', title: 'Delivery Cities & Currencies' },
  customers: { breadcrumb: 'Operations / Customers', title: 'Customer Directory' },
};

const DEFAULT_CITIES = ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Delhi NCR'];

function buildAttentionItems(overview, { onViewTickets, onViewOrders, onViewLowStock }) {
  if (!overview) return [];
  const items = [];
  const scheduled = overview.orders.filter((o) => o.status === 'Scheduled').length;
  const pickups = overview.orders.filter((o) => o.status === 'Pickup Scheduled').length;
  const disputed = overview.orders.filter((o) => o.status === 'Disputed').length;
  const openTickets = overview.tickets.filter((t) => t.status === 'Open').length;
  const lowStock = overview.products.filter((p) => p.stockAvailable <= 2 && p.active).length;

  if (openTickets > 0) {
    items.push({
      id: 'tickets',
      title: `${openTickets} Open Maintenance ${openTickets === 1 ? 'Ticket' : 'Tickets'}`,
      detail: 'Waiting for field technician dispatch',
      actionLabel: 'Open Queue',
      onClick: onViewTickets,
    });
  }
  if (scheduled > 0) {
    items.push({
      id: 'scheduled',
      title: `${scheduled} Scheduled ${scheduled === 1 ? 'Delivery' : 'Deliveries'}`,
      detail: 'Ready to move to Out for Delivery or Active',
      actionLabel: 'Review Orders',
      onClick: () => onViewOrders('Scheduled'),
    });
  }
  if (pickups > 0) {
    items.push({
      id: 'pickups',
      title: `${pickups} Return ${pickups === 1 ? 'Pickup' : 'Pickups'} Pending`,
      detail: 'Mark Returned once inspected to restore stock',
      actionLabel: 'Manage Pickups',
      onClick: () => onViewOrders('Pickup Scheduled'),
    });
  }
  if (disputed > 0) {
    items.push({
      id: 'disputes',
      title: `${disputed} Disputed ${disputed === 1 ? 'Order' : 'Orders'}`,
      detail: 'Damage inspection claim open',
      actionLabel: 'Resolve Claims',
      onClick: () => onViewOrders('Disputed'),
    });
  }
  if (lowStock > 0) {
    items.push({
      id: 'low-stock',
      title: `${lowStock} Low-Stock ${lowStock === 1 ? 'Item' : 'Items'} (≤ 2 units)`,
      detail: 'Restock units to keep storefront availability',
      actionLabel: 'View Low Stock',
      onClick: onViewLowStock,
    });
  }
  return items;
}

export function AdminConsoleView({
  user,
  token,
  onAdminAuthenticated,
  onLogout,
  onCatalogMutated,
}) {
  const [adminStatus, setAdminStatus] = useState(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [section, setSection] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Filters
  const [invCategoryFilter, setInvCategoryFilter] = useState('All');
  const [invSearch, setInvSearch] = useState('');
  const [invCityFilter, setInvCityFilter] = useState('All');
  const [invStockFilter, setInvStockFilter] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState('All');
  const [ticketSearch, setTicketSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerStatusFilter, setCustomerStatusFilter] = useState('All');

  // Active modals
  const [addModalCategory, setAddModalCategory] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [aiTargetProduct, setAiTargetProduct] = useState(null);
  const [resaleSourceModal, setResaleSourceModal] = useState({ open: false, product: null });
  const [claimModalOrder, setClaimModalOrder] = useState(null);
  const [ticketEditModal, setTicketEditModal] = useState(null);
  const [showAddHubModal, setShowAddHubModal] = useState(false);

  const isAdmin = Boolean(token && user?.role === 'admin');

  useEffect(() => {
    if (!isAdmin) {
      api.getAdminStatus().then(setAdminStatus).catch(() => {});
    }
  }, [isAdmin]);

  function notify(msg) {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  }

  function handleAdminError(err, fallbackMsg) {
    const message = err instanceof Error ? err.message : fallbackMsg;
    if (err && typeof err === 'object' && (err.status === 401 || err.status === 403)) {
      setAuthError(message);
      onLogout();
      return;
    }
    setError(message);
  }

  async function loadOverview() {
    if (!token || user?.role !== 'admin') return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminOverview(token);
      setOverview(data);
    } catch (err) {
      handleAdminError(err, 'Unable to load operations overview.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadOverview();
    }
  }, [isAdmin, token]);

  async function refreshAfterMutation(message, syncCatalog = false) {
    await loadOverview();
    if (syncCatalog) onCatalogMutated();
    if (message) notify(message);
  }

  async function handleAdminAuth(e) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = adminStatus?.requiresSetup
        ? await api.claimAdmin(passcode)
        : await api.loginAdmin(passcode);
      setPasscode('');
      onAdminAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleCreateProduct(payload) {
    if (!token) return;
    setError(null);
    try {
      const created = await api.createProduct(token, payload);
      setAddModalCategory(null);
      setSection('inventory');
      await refreshAfterMutation(
        `Added "${created.product.name}" to catalog (${created.product.stockTotal} units).`,
        true
      );
    } catch (err) {
      handleAdminError(err, 'Failed to create product.');
    }
  }

  async function handleSaveEdit(productId, payload) {
    if (!token) return;
    setError(null);
    try {
      const updated = await api.updateProduct(token, productId, payload);
      setEditingProduct(null);
      await refreshAfterMutation(`Updated "${updated.product.name}".`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to update product.');
    }
  }

  async function handleRestockUnit(product) {
    if (!token) return;
    setError(null);
    try {
      await api.updateProduct(token, product.id, {
        stockTotal: product.stockTotal + 1,
        stockAvailable: product.stockAvailable + 1,
      });
      await refreshAfterMutation(`Added +1 unit to ${product.name}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to update stock.');
    }
  }

  async function handleToggleVisibility(product) {
    if (!token) return;
    setError(null);
    try {
      await api.updateProduct(token, product.id, { active: !product.active });
      await refreshAfterMutation(
        `"${product.name}" is now ${!product.active ? 'Listed' : 'Hidden'} on the storefront.`,
        true
      );
    } catch (err) {
      handleAdminError(err, 'Failed to update visibility.');
    }
  }

  async function handleConfirmDeleteProduct() {
    if (!token || !deleteConfirmProduct) return;
    setError(null);
    setDeletingProduct(true);
    try {
      const deletedName = deleteConfirmProduct.name;
      await api.deleteProduct(token, deleteConfirmProduct.id);
      setDeleteConfirmProduct(null);
      await refreshAfterMutation(`Removed "${deletedName}" from inventory.`, true);
    } catch (err) {
      setDeleteConfirmProduct(null);
      handleAdminError(err, 'Cannot delete this item.');
    } finally {
      setDeletingProduct(false);
    }
  }

  async function handleApplyAiPricing(product, payload) {
    if (!token) return;
    await api.applyAiPrice(token, product.id, payload);
    setAiTargetProduct(null);
    await refreshAfterMutation(`Applied AI dynamic pricing to "${product.name}".`, true);
  }

  async function handleOrderStatusChange(orderId, status) {
    if (!token) return;
    setError(null);
    try {
      await api.updateOrder(token, orderId, { status });
      await refreshAfterMutation(`Order ${orderId} updated to ${status}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to update order.');
    }
  }

  async function handleSaveClaim(orderId, payload) {
    if (!token) return;
    setError(null);
    try {
      await api.updateOrder(token, orderId, payload);
      setClaimModalOrder(null);
      await refreshAfterMutation(`Updated claim & status for order ${orderId}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to save damage claim.');
    }
  }

  async function handleClearClaim(order) {
    if (!token) return;
    setError(null);
    try {
      await api.updateOrder(token, order.id, {
        status: order.status === 'Disputed' ? 'Active' : order.status,
        damageClaimAmount: 0,
        damageNotes: 'Claim cleared by operations',
      });
      setClaimModalOrder(null);
      await refreshAfterMutation(`Cleared claim for order ${order.id}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to clear claim.');
    }
  }

  async function handleQuickTicketStatus(ticket, nextStatus) {
    if (!token) return;
    setError(null);
    try {
      await api.updateTicket(token, ticket.id, {
        status: nextStatus,
        technicianName:
          nextStatus === 'Technician Assigned' && ticket.technicianName === 'Pending Dispatch'
            ? 'Aravind N. (Field Tech)'
            : ticket.technicianName,
        resolutionNotes:
          nextStatus === 'Resolved' && !ticket.resolutionNotes
            ? 'Serviced and verified by field technician.'
            : ticket.resolutionNotes,
      });
      await refreshAfterMutation(`Ticket ${ticket.id} updated to ${nextStatus}.`);
    } catch (err) {
      handleAdminError(err, 'Failed to update ticket.');
    }
  }

  async function handleSaveTicketEdit(ticketId, payload) {
    if (!token) return;
    setError(null);
    try {
      await api.updateTicket(token, ticketId, payload);
      setTicketEditModal(null);
      await refreshAfterMutation(`Updated maintenance ticket ${ticketId}.`);
    } catch (err) {
      handleAdminError(err, 'Failed to update maintenance ticket.');
    }
  }

  async function handleCreateResaleItem(payload) {
    if (!token) return;
    setError(null);
    try {
      const res = await api.createResaleItem(token, payload);
      setResaleSourceModal({ open: false, product: null });
      setSection('resale');
      await refreshAfterMutation(`Listed "${res.item.name}" in Resale Marketplace.`);
    } catch (err) {
      handleAdminError(err, 'Failed to create resale listing.');
    }
  }

  async function handleToggleResaleActive(item) {
    if (!token) return;
    setError(null);
    try {
      await api.updateResaleItem(token, item.id, { active: !item.active });
      await refreshAfterMutation(
        `Resale listing "${item.name}" is now ${!item.active ? 'Listed' : 'Paused'}.`
      );
    } catch (err) {
      handleAdminError(err, 'Failed to update resale item.');
    }
  }

  async function handleResaleOrderStatus(orderId, status) {
    if (!token) return;
    setError(null);
    try {
      await api.updateResaleOrder(token, orderId, { status });
      await refreshAfterMutation(`Resale order ${orderId} updated to ${status}.`);
    } catch (err) {
      handleAdminError(err, 'Failed to update resale order.');
    }
  }

  async function handleToggleArea(areaId, active) {
    if (!token) return;
    setError(null);
    try {
      await api.updateServiceArea(token, areaId, { active });
      await refreshAfterMutation(`Service hub status updated to ${active ? 'Active' : 'Paused'}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to update service area.');
    }
  }

  async function handleCreateHub(payload) {
    if (!token) return;
    setError(null);
    try {
      await api.createServiceArea(token, payload);
      setShowAddHubModal(false);
      await refreshAfterMutation(`Added service hub for ${payload.city}.`, true);
    } catch (err) {
      handleAdminError(err, 'Failed to add service area.');
    }
  }

  async function handleUpdateCustomer(userId, payload, message) {
    if (!token) return;
    setError(null);
    try {
      await api.updateAdminUser(token, userId, payload);
      await refreshAfterMutation(message);
    } catch (err) {
      handleAdminError(err, 'Failed to update customer account.');
    }
  }

  const allCityOptions = useMemo(
    () => overview?.serviceAreas.map((a) => a.city) ?? DEFAULT_CITIES,
    [overview]
  );

  const inventorySummary = useMemo(() => {
    if (!overview) {
      return { totalSkus: 0, lowStockCount: 0, totalUnits: 0, availableUnits: 0, rentedUnits: 0 };
    }
    const totalSkus = overview.products.length;
    const lowStockCount = overview.products.filter((p) => p.stockAvailable <= 2).length;
    const totalUnits = overview.products.reduce((sum, p) => sum + p.stockTotal, 0);
    const availableUnits = overview.products.reduce((sum, p) => sum + p.stockAvailable, 0);
    return {
      totalSkus,
      lowStockCount,
      totalUnits,
      availableUnits,
      rentedUnits: Math.max(0, totalUnits - availableUnits),
    };
  }, [overview]);

  const filteredInventory = useMemo(() => {
    if (!overview) return [];
    const q = invSearch.trim().toLowerCase();
    return overview.products.filter((p) => {
      if (invCategoryFilter !== 'All' && p.category !== invCategoryFilter) return false;
      if (invCityFilter !== 'All' && !p.cities.includes(invCityFilter)) return false;
      if (invStockFilter === 'low' && p.stockAvailable > 2) return false;
      if (invStockFilter === 'hidden' && p.active) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [overview, invCategoryFilter, invCityFilter, invStockFilter, invSearch]);

  const filteredOrders = useMemo(() => {
    if (!overview) return [];
    const q = orderSearch.trim().toLowerCase();
    return overview.orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [overview, orderStatusFilter, orderSearch]);

  const filteredTickets = useMemo(() => {
    if (!overview) return [];
    const q = ticketSearch.trim().toLowerCase();
    return overview.tickets.filter((t) => {
      if (ticketStatusFilter !== 'All' && t.status !== ticketStatusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.productName.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q)
      );
    });
  }, [overview, ticketStatusFilter, ticketSearch]);

  const filteredCustomers = useMemo(() => {
    if (!overview) return [];
    const q = customerSearch.trim().toLowerCase();
    return overview.users.filter((u) => {
      if (customerStatusFilter !== 'All' && u.status !== customerStatusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
      );
    });
  }, [overview, customerSearch, customerStatusFilter]);

  const attentionItems = useMemo(
    () =>
      buildAttentionItems(overview, {
        onViewTickets: () => {
          setTicketStatusFilter('Open');
          setSection('maintenance');
        },
        onViewOrders: (status) => {
          setOrderStatusFilter(status);
          setSection('orders');
        },
        onViewLowStock: () => {
          setInvStockFilter('low');
          setInvCategoryFilter('All');
          setSection('inventory');
        },
      }),
    [overview]
  );

  if (!isAdmin) {
    return (
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-rose-600" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold text-zinc-900">
              {adminStatus?.requiresSetup ? 'Set Up Admin Console' : 'Operations Admin Sign In'}
            </h1>
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed">
            {adminStatus?.requiresSetup
              ? 'First-run setup: create an operations passcode (min 6 characters) to manage furniture stock, rental orders, maintenance tickets, and city hubs.'
              : 'Enter your RentEase operations passcode to manage inventory, orders, maintenance dispatch, and hubs.'}
          </p>

          {authError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                {adminStatus?.requiresSetup ? 'New Admin Passcode' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter at least 6 characters"
                className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : adminStatus?.requiresSetup
                  ? 'Set Passcode & Open Console'
                  : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3, count: null },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Box,
      count: inventorySummary.lowStockCount > 0 ? inventorySummary.lowStockCount : null,
    },
    {
      id: 'orders',
      label: 'Orders & Claims',
      icon: Truck,
      count: overview ? overview.orders.filter((o) => o.status !== 'Returned').length : null,
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: Wrench,
      count: overview ? overview.kpis.openTickets : null,
    },
    { id: 'resale', label: 'Resale Store', icon: Tag, count: null },
    { id: 'areas', label: 'Service Hubs', icon: MapPin, count: null },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      count: overview ? overview.users.length : null,
    },
  ];

  const currentMeta = SECTION_META[section] || SECTION_META.overview;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 p-4 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-3 pb-2 text-xs font-medium text-zinc-500">Operations Workspace</div>
          <nav
            aria-label="Admin sections"
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1"
          >
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`font-mono tabular-nums text-xs ${
                        active ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 lg:mt-6 flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out of Admin</span>
        </button>
      </aside>

      <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-200">
          <div>
            <div className="text-xs text-zinc-500">{currentMeta.breadcrumb}</div>
            <h1 className="font-display text-xl font-bold text-zinc-900 mt-0.5">
              {currentMeta.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {overview && (
              <button
                type="button"
                onClick={() => {
                  exportOperationsCsv(overview);
                  notify('Downloaded operations & analytics CSV report.');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 hover:border-zinc-400 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAddModalCategory('Furniture')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Furniture</span>
            </button>
          </div>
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
          <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {error}
          </div>
        )}

        {loading || !overview ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-20 bg-zinc-100 rounded-lg animate-pulse" />
              ))}
            </div>
            <div className="h-44 bg-zinc-100 rounded-lg animate-pulse" />
          </div>
        ) : (
          <>
            {section === 'overview' && (
              <AdminOverviewSection
                overview={overview}
                attentionItems={attentionItems}
                onNavigate={setSection}
                onFilterOrders={setOrderStatusFilter}
                onFilterTickets={setTicketStatusFilter}
              />
            )}

            {section === 'inventory' && (
              <AdminInventorySection
                inventorySummary={inventorySummary}
                filteredInventory={filteredInventory}
                allCityOptions={allCityOptions}
                categoryFilter={invCategoryFilter}
                onCategoryFilterChange={setInvCategoryFilter}
                cityFilter={invCityFilter}
                onCityFilterChange={setInvCityFilter}
                stockFilter={invStockFilter}
                onStockFilterChange={setInvStockFilter}
                search={invSearch}
                onSearchChange={setInvSearch}
                onOpenAiPricing={setAiTargetProduct}
                onRestockUnit={handleRestockUnit}
                onOpenResale={(product) => setResaleSourceModal({ open: true, product })}
                onOpenEdit={setEditingProduct}
                onToggleVisibility={handleToggleVisibility}
                onRequestDelete={setDeleteConfirmProduct}
              />
            )}

            {section === 'orders' && (
              <AdminOrdersSection
                orders={overview.orders}
                filteredOrders={filteredOrders}
                statusFilter={orderStatusFilter}
                onStatusFilterChange={setOrderStatusFilter}
                search={orderSearch}
                onSearchChange={setOrderSearch}
                onOrderStatusChange={handleOrderStatusChange}
                onOpenClaimModal={setClaimModalOrder}
              />
            )}

            {section === 'maintenance' && (
              <AdminMaintenanceSection
                tickets={overview.tickets}
                filteredTickets={filteredTickets}
                statusFilter={ticketStatusFilter}
                onStatusFilterChange={setTicketStatusFilter}
                search={ticketSearch}
                onSearchChange={setTicketSearch}
                onQuickTicketStatus={handleQuickTicketStatus}
                onOpenTicketEdit={setTicketEditModal}
              />
            )}

            {section === 'resale' && (
              <AdminResaleSection
                resaleItems={overview.resaleItems || []}
                resaleOrders={overview.resaleOrders || []}
                onOpenAddResale={() => setResaleSourceModal({ open: true, product: null })}
                onToggleResaleActive={handleToggleResaleActive}
                onUpdateResaleOrderStatus={handleResaleOrderStatus}
              />
            )}

            {section === 'areas' && (
              <AdminHubsSection
                serviceAreas={overview.serviceAreas}
                onOpenAddHub={() => setShowAddHubModal(true)}
                onToggleArea={handleToggleArea}
              />
            )}

            {section === 'customers' && (
              <AdminCustomersSection
                filteredCustomers={filteredCustomers}
                allCityOptions={allCityOptions}
                statusFilter={customerStatusFilter}
                onStatusFilterChange={setCustomerStatusFilter}
                search={customerSearch}
                onSearchChange={setCustomerSearch}
                onUpdateCustomer={handleUpdateCustomer}
              />
            )}
          </>
        )}
      </main>

      <DeleteProductModal
        product={deleteConfirmProduct}
        busy={deletingProduct}
        onClose={() => setDeleteConfirmProduct(null)}
        onConfirm={handleConfirmDeleteProduct}
      />

      <ClaimModal
        order={claimModalOrder}
        onClose={() => setClaimModalOrder(null)}
        onSave={handleSaveClaim}
        onClear={handleClearClaim}
      />

      <TicketDispatchModal
        ticket={ticketEditModal}
        onClose={() => setTicketEditModal(null)}
        onSave={handleSaveTicketEdit}
      />

      <AddHubModal
        open={showAddHubModal}
        onClose={() => setShowAddHubModal(false)}
        onCreate={handleCreateHub}
      />

      <AddProductModal
        open={Boolean(addModalCategory)}
        presetCategory={addModalCategory || 'Furniture'}
        allCityOptions={allCityOptions}
        token={token}
        onNotify={notify}
        onError={setError}
        onClose={() => setAddModalCategory(null)}
        onCreate={handleCreateProduct}
      />

      <EditProductModal
        product={editingProduct}
        allCityOptions={allCityOptions}
        token={token}
        onNotify={notify}
        onError={setError}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveEdit}
      />

      <AiPricingModal
        product={aiTargetProduct}
        allCityOptions={allCityOptions}
        token={token}
        onClose={() => setAiTargetProduct(null)}
        onApply={handleApplyAiPricing}
        onAuthError={(err, msg) => {
          setAiTargetProduct(null);
          handleAdminError(err, msg);
        }}
      />

      <AddResaleModal
        open={resaleSourceModal.open}
        initialProduct={resaleSourceModal.product}
        allCityOptions={allCityOptions}
        onClose={() => setResaleSourceModal({ open: false, product: null })}
        onCreate={handleCreateResaleItem}
      />
    </div>
  );
}
