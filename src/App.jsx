import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './lib/api.js';
import { Navbar } from './components/Navbar.jsx';
import { Storefront } from './components/Storefront.jsx';
import { ResaleView } from './components/ResaleView.jsx';
import { ProductDetailModal } from './components/ProductDetailModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { MyRentalsView } from './components/MyRentalsView.jsx';
import { AdminConsoleView } from './components/AdminConsoleView.jsx';
import { OfflineIndicator } from './components/PWAComponents.jsx';

const CART_STORAGE_KEY = 'rentease_cart_v1';

function loadSavedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) =>
        i &&
        typeof i.productId === 'string' &&
        Number.isInteger(i.tenureMonths) &&
        Number.isInteger(i.quantity) &&
        i.quantity >= 1 &&
        i.quantity <= 5
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState('store');
  const [selectedCity, setSelectedCity] = useState('Chennai');
  const [products, setProducts] = useState([]);
  const [serviceAreas, setServiceAreas] = useState([]);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);

  // In-memory auth session state (never stored in localStorage/sessionStorage)
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  // Shopping Bag (cart items persisted across refresh)
  const [cart, setCart] = useState(loadSavedCart);
  const [cartOpen, setCartOpen] = useState(false);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const loadCatalog = useCallback(async (city) => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const data = await api.getCatalog(city);
      setProducts(data.products);
      setServiceAreas(data.serviceAreas);
      setBusinessProfile(data.businessProfile);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog(selectedCity);
  }, [selectedCity, loadCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (catalogLoading || products.length === 0) return;
    setCart((prev) => {
      const next = prev
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId && p.active);
          if (!prod || prod.stockAvailable < 1) return null;
          const validTenures = Array.isArray(prod.tenureOptions) && prod.tenureOptions.length > 0
            ? prod.tenureOptions
            : [12];
          const tenureMonths = validTenures.includes(item.tenureMonths)
            ? item.tenureMonths
            : validTenures[0];
          const quantity = Math.min(item.quantity, prod.stockAvailable, 5);
          return { productId: prod.id, tenureMonths, quantity };
        })
        .filter(Boolean);
      if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
      return next;
    });
  }, [products, catalogLoading]);

  const activeArea = useMemo(
    () => serviceAreas.find((a) => a.city === selectedCity) ?? serviceAreas[0],
    [serviceAreas, selectedCity]
  );

  function showToast(msg) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }

  function handleAddToCart(product, tenureMonths) {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id && i.tenureMonths === tenureMonths);
      if (existing) {
        const nextQty = Math.min(5, product.stockAvailable, existing.quantity + 1);
        return prev.map((i) =>
          i.productId === product.id && i.tenureMonths === tenureMonths
            ? { ...i, quantity: nextQty }
            : i
        );
      }
      return [...prev, { productId: product.id, tenureMonths, quantity: 1 }];
    });
    showToast(`Added ${product.name} (${tenureMonths} mo) to bag`);
  }

  function handleUpdateQty(productId, tenureMonths, delta) {
    const product = products.find((p) => p.id === productId);
    const maxAllowed = product ? Math.min(5, Math.max(1, product.stockAvailable)) : 5;
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.tenureMonths === tenureMonths
            ? { ...i, quantity: Math.min(maxAllowed, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function handleRemoveItem(productId, tenureMonths) {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.tenureMonths === tenureMonths)));
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cityNames = serviceAreas.length > 0 ? serviceAreas.map((a) => a.city) : ['Chennai', 'Bengaluru', 'Mumbai'];

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {catalogError && activeView === 'store' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg flex items-center justify-between">
            <span>{catalogError}</span>
            <button
              type="button"
              onClick={() => loadCatalog(selectedCity)}
              className="px-3 py-1 text-xs font-medium text-white bg-rose-600 rounded cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {activeView === 'store' && (
        <Storefront
          products={products}
          serviceAreas={serviceAreas}
          businessProfile={businessProfile}
          selectedCity={selectedCity}
          loading={catalogLoading}
          onCityChange={setSelectedCity}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleAddToCart}
          onOpenResale={() => setActiveView('resale')}
        />
      )}

      {activeView === 'resale' && (
        <ResaleView
          serviceAreas={serviceAreas}
          selectedCity={selectedCity}
          user={user}
          token={token}
          onCityChange={setSelectedCity}
          onRequireAuth={() => setAuthModalOpen(true)}
          onOrderComplete={() => showToast('Resale order scheduled successfully')}
          onViewOrders={() => setActiveView('rentals')}
        />
      )}

      {activeView === 'rentals' && (
        <MyRentalsView
          user={user}
          token={token}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
          onBrowseCatalog={() => setActiveView('store')}
        />
      )}

      {activeView === 'admin' && (
        <AdminConsoleView
          user={user}
          token={token}
          onAdminAuthenticated={(nextToken, nextUser) => {
            setToken(nextToken);
            setUser(nextUser);
          }}
          onLogout={handleLogout}
          onCatalogMutated={() => loadCatalog(selectedCity)}
        />
      )}

      <ProductDetailModal
        product={selectedProduct}
        selectedCity={selectedCity}
        activeArea={activeArea}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        serviceAreas={serviceAreas}
        selectedCity={selectedCity}
        user={user}
        token={token}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onRequireAuth={() => setAuthModalOpen(true)}
        onOrderSuccess={() => {
          loadCatalog(selectedCity);
        }}
        onViewOrders={() => {
          setCartOpen(false);
          setActiveView('rentals');
        }}
      />

      <AuthModal
        open={authModalOpen}
        defaultCity={selectedCity}
        cities={cityNames}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(nextToken, nextUser) => {
          setToken(nextToken);
          setUser(nextUser);
          showToast(`Signed in as ${nextUser.name}`);
        }}
      />

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 px-4 py-2.5 bg-zinc-900 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
