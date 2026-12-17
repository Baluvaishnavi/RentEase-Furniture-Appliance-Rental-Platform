import { useMemo, useState } from 'react';
import { ArrowRight, Globe, MapPin, Search } from 'lucide-react';
import { formatFromInr } from '../../shared/pricing.js';
import { ProductVisual } from './ProductVisual.jsx';

export function Storefront({
  products,
  serviceAreas,
  businessProfile,
  selectedCity,
  loading,
  onCityChange,
  onSelectProduct,
  onQuickAdd,
  onOpenResale,
}) {
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');

  const activeArea = useMemo(
    () => serviceAreas.find((a) => a.city === selectedCity) ?? serviceAreas[0],
    [serviceAreas, selectedCity]
  );

  const domesticAreas = useMemo(
    () => serviceAreas.filter((a) => !a.isCrossBorder),
    [serviceAreas]
  );
  const crossBorderAreas = useMemo(
    () => serviceAreas.filter((a) => a.isCrossBorder),
    [serviceAreas]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.baseMonthlyRent12 - b.baseMonthlyRent12);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.baseMonthlyRent12 - a.baseMonthlyRent12);
    }
    return [...list].sort((a, b) => b.rentedCount - a.rentedCount);
  }, [products, category, searchQuery, sortBy]);

  return (
    <main>
      <section className="border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700">
                {activeArea?.isCrossBorder ? (
                  <Globe className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                )}
                <label htmlFor="hero-city-select" className="sr-only">Select City</label>
                <select
                  id="hero-city-select"
                  value={selectedCity}
                  onChange={(e) => onCityChange(e.target.value)}
                  className="bg-transparent font-medium text-zinc-900 focus:outline-none cursor-pointer"
                >
                  {domesticAreas.length > 0 && (
                    <optgroup label="India">
                      {domesticAreas.map((area) => (
                        <option key={area.id} value={area.city}>
                          {area.city} ({area.currency || 'INR'})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {crossBorderAreas.length > 0 && (
                    <optgroup label="International">
                      {crossBorderAreas.map((area) => (
                        <option key={area.id} value={area.city}>
                          {area.city}, {area.country} ({area.currency})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                {activeArea && (
                  <>
                    <span className="text-zinc-300" aria-hidden="true">|</span>
                    <span className="text-zinc-600">{activeArea.slaDays}-day delivery</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 leading-[1.12] [text-wrap:balance] max-w-xl">
                Rent quality furniture & appliances by the month.
              </h1>

              <p className="text-base text-zinc-600 leading-relaxed max-w-lg">
                Pick a 3 to 24-month plan in {selectedCity} with doorstep setup, free maintenance, and easy returns—or buy certified second-hand units outright.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalog-section"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse Rentals</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onOpenResale}
                  className="px-4 py-3 text-sm font-medium text-zinc-800 border border-zinc-300 hover:border-zinc-400 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Buy Second-Hand
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-60 sm:h-72 lg:h-80 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                <img
                  src="/src/assets/images/hero_living_room_1795884629141.jpg"
                  alt="Modern apartment furnished with sofa, coffee table, and natural lighting"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog-section" className="bg-zinc-50/70 py-10 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
                Available in {selectedCity}
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                {filteredProducts.length} items ready to deliver · Prices shown in{' '}
                <span className="font-mono font-medium text-zinc-900">{activeArea?.currency || 'INR'}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search beds, sofa, fridge..."
                  aria-label="Search catalog"
                  className="pl-9 pr-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg w-56 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
                {['All', 'Furniture', 'Appliances', 'Combos'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === cat
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="px-3 py-2 text-xs font-medium bg-white border border-zinc-300 rounded-lg text-zinc-700 focus:outline-none focus:ring-2 focus:ring-rose-600"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">Rent: Low to High</option>
                <option value="price-desc">Rent: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white border border-zinc-200 rounded-xl p-4 animate-pulse space-y-4">
                  <div className="aspect-[4/3] bg-zinc-200 rounded-lg" />
                  <div className="h-4 bg-zinc-200 rounded w-1/3" />
                  <div className="h-5 bg-zinc-200 rounded w-3/4" />
                  <div className="h-9 bg-zinc-200 rounded w-full" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-10 bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-zinc-900">
                No items found in {selectedCity}
              </p>
              <p className="text-sm text-zinc-600">
                Clear your search or switch to All categories to view available items.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg cursor-pointer"
              >
                Show All Items
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const tenures =
                  Array.isArray(product.tenureOptions) && product.tenureOptions.length > 0
                    ? product.tenureOptions
                    : [12];
                const quickTenure = tenures.includes(12) ? 12 : tenures[0];

                return (
                  <article
                    key={product.id}
                    className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                    >
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        visualKey={product.visualKey}
                        name={product.name}
                      />
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between text-xs text-zinc-500">
                          <span className="font-medium text-zinc-600">
                            {product.category} · {product.subCategory}
                          </span>
                          <span className={`font-mono tabular-nums ${product.stockAvailable > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {product.stockAvailable > 0 ? `${product.stockAvailable} in stock` : 'Out of stock'}
                          </span>
                        </div>

                        <h3 className="mt-1.5 font-display text-base font-semibold text-zinc-900 leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-mono tabular-nums text-lg font-semibold text-zinc-900">
                            {formatFromInr(product.baseMonthlyRent12, activeArea)}
                            <span className="text-xs font-normal text-zinc-500">/mo</span>
                          </div>
                          <div className="text-xs text-zinc-500 font-mono tabular-nums">
                            {formatFromInr(product.securityDeposit, activeArea)} deposit
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="px-3 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 hover:border-zinc-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            disabled={product.stockAvailable < 1}
                            onClick={() => onQuickAdd(product, quickTenure)}
                            className="px-3.5 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:bg-zinc-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {product.stockAvailable > 0 ? `Add (${quickTenure} mo)` : 'Out of Stock'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="bg-white py-12 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-zinc-900">
            How renting works
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-zinc-200">
            <div>
              <div className="text-xs font-mono font-semibold text-rose-600">Step 1</div>
              <h3 className="mt-1 font-display text-base font-semibold text-zinc-900">Pick your items & plan</h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Select furniture or appliances and choose a 3, 6, 12, or 24-month plan that fits your stay.
              </p>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-rose-600">Step 2</div>
              <h3 className="mt-1 font-display text-base font-semibold text-zinc-900">Schedule delivery & setup</h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Check your postal code in the bag, pick a delivery date, and our team delivers and installs everything.
              </p>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-rose-600">Step 3</div>
              <h3 className="mt-1 font-display text-base font-semibold text-zinc-900">Extend, service, or return</h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                Request free repairs or relocation anytime from My Orders, extend your stay, or schedule a pickup.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-zinc-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            <span className="font-display font-semibold text-zinc-900">RentEase</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Support: {businessProfile?.supportEmail ?? 'care@rentease.in'}</span>
          </div>
          <span>© 2026 RentEase Urban Living</span>
        </div>
      </footer>
    </main>
  );
}
