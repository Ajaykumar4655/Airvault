import { Outlet, NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Inventory & Parts', icon: Package },
  { to: '/admin/orders', label: 'Orders & Dispatch', icon: ClipboardList },
  { to: '/admin/users', label: 'Trade Accounts', icon: Users },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="w-full shrink-0 bg-slate-950 text-slate-200 lg:w-64 lg:min-h-screen">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-xs font-black text-white">
              AV
            </div>
            <div>
              <p className="text-sm font-bold text-white">AirVault Admin</p>
              <p className="text-[11px] text-slate-400">Guildford Hub</p>
            </div>
          </Link>
          <ShieldCheck className="h-4 w-4 text-sky-400" />
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:space-y-1">
          {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </div>
    </div>
  );
}
