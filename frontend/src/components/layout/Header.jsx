import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  User,
  ShieldCheck,
  Phone,
  Truck,
  LogOut,
  BadgeCheck,
  LayoutDashboard,
} from 'lucide-react';
import { COMPANY } from '../../utils/constants';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { setFilters } from '../../redux/productSlice';
import { toggleTradePricePreview } from '../../redux/uiSlice';
import logoUrl from '../../assets/logo.svg';

export const DEFAULT_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Parts Catalogue' },
  { to: '/products?category=compressors', label: 'Compressors' },
  { to: '/products?category=air-filtration', label: 'Filtration' },
  { to: '/products?category=fan-motors', label: 'Fan Motors' },
  { to: '/orders', label: 'Track Orders' },
];

export default function Header({
  navLinks = DEFAULT_NAV_LINKS,
  logo = logoUrl,
  searchPlaceholder = 'Search SKU, compressor model, capacitor µF, brand...',
  searchButtonLabel = 'Search',
  loginLabel = 'Trade Login',
  cartLabel = 'Cart',
  tradeCtaLabel = 'Apply for Trade Credit Account →',
} = {}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { itemCount, openDrawer } = useCart();
  const { user, isAuthenticated, isAdmin, isTrade, logout } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchTerm, category: 'all' }));
    navigate(`/products${searchTerm.trim() ? `?q=${encodeURIComponent(searchTerm.trim())}` : ''}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top trade dispatch bar */}
      <div className="bg-slate-900 text-xs text-slate-200">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-sky-400" />
              Same-day AusPost & StarTrack dispatch from <strong className="text-white">Guildford NSW 2161</strong>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              ABN {COMPANY.abn}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => dispatch(toggleTradePricePreview())}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                isTrade
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              title="Toggle trade pricing preview"
            >
              <BadgeCheck className="h-3 w-3" />
              {isTrade ? 'Trade Pricing ON' : 'Preview Trade Pricing'}
            </button>
            <a
              href={COMPANY.phoneHref}
              className="hidden sm:inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
            >
              <Phone className="h-3 w-3" />
              {COMPANY.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="container-page flex items-center justify-between gap-4 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden cursor-pointer hover:bg-slate-50"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center shrink-0">
            <img src={logo} alt="AirVault — Advanced Air Parts" className="h-10 w-auto" />
          </Link>
        </div>

        {/* Desktop SKU / Part search */}
        <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700 cursor-pointer"
            >
              {searchButtonLabel}
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-sky-600" />
                <span className="max-w-[110px] truncate">{user?.name || 'Account'}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <User className="h-4 w-4 text-slate-500" />
              <span>{loginLabel}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
            aria-label="Open order cart"
          >
            <ShoppingCart className="h-4 w-4 text-sky-400" />
            <span className="hidden sm:inline">{cartLabel}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1.5 text-[11px] font-bold text-white">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop navigation bar */}
      <nav className="hidden border-t border-slate-100 bg-slate-50/70 lg:block">
        <div className="container-page flex items-center justify-between py-2">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive && !link.to.includes('?')
                        ? 'bg-sky-100 text-sky-800'
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link
            to="/register"
            className="text-xs font-semibold text-sky-700 hover:text-sky-800"
          >
            {tradeCtaLabel}
          </Link>
        </div>
      </nav>

      {/* Mobile drawer menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <form onSubmit={handleSearch} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search SKU or part..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Go
            </button>
          </form>
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50"
              >
                Admin Console
              </Link>
            </li>
          </ul>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-300 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex-1 rounded-xl bg-rose-50 py-2 text-center text-sm font-semibold text-rose-700"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-300 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-sky-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Trade Signup
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
