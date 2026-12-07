import { ShoppingBag, User } from 'lucide-react';

export function Navbar({
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
  onLogout,
}) {
  const navLinkClass = (isActive) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
      isActive
        ? 'text-zinc-900 border-rose-600'
        : 'text-zinc-600 border-transparent hover:text-zinc-900 hover:border-zinc-300'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded"
        >
          RentEase
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className={`${navLinkClass(activeView === 'store')} cursor-pointer`}
          >
            Rentals
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resale')}
            className={`${navLinkClass(activeView === 'resale')} cursor-pointer`}
          >
            Resale Store
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rentals')}
            className={`${navLinkClass(activeView === 'rentals')} cursor-pointer`}
          >
            My Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`${navLinkClass(activeView === 'admin')} cursor-pointer`}
          >
            Admin
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg whitespace-nowrap">
              <User className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" aria-hidden="true" />
              <span>{user.name.split(' ')[0]}</span>
              <button
                type="button"
                onClick={onLogout}
                className="text-zinc-500 hover:text-zinc-900 underline underline-offset-2 ml-0.5 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 hover:border-zinc-400 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs bg-rose-700/80 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      <nav aria-label="Mobile navigation" className="md:hidden flex items-center justify-around border-t border-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600">
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${activeView === 'store' ? 'text-rose-600 font-semibold' : ''}`}
        >
          Rentals
        </button>
        <button
          type="button"
          onClick={() => onNavigate('resale')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${activeView === 'resale' ? 'text-rose-600 font-semibold' : ''}`}
        >
          Resale
        </button>
        <button
          type="button"
          onClick={() => onNavigate('rentals')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${activeView === 'rentals' ? 'text-rose-600 font-semibold' : ''}`}
        >
          My Orders
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`px-2 py-1 whitespace-nowrap shrink-0 ${activeView === 'admin' ? 'text-rose-600 font-semibold' : ''}`}
        >
          Admin
        </button>
      </nav>
    </header>
  );
}
