import { NavLink, Link } from 'react-router-dom';
import { ShoppingBag, Store, Search, Bookmark } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Buyer', icon: ShoppingBag, end: true },
  { to: '/seller', label: 'Seller', icon: Store },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Search className="h-5 w-5" />
          </span>
          <span className="text-base font-semibold text-slate-800 sm:text-lg">
            Aggregated Search
            <span className="hidden text-slate-400 sm:inline"> &amp; Scam Detector</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
