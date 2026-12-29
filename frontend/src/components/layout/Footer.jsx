import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Truck } from 'lucide-react';
import { COMPANY, CATEGORIES } from '../../utils/constants';

export default function Footer({ company = COMPANY, categories = CATEGORIES }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & ABN */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 font-black text-white">
                AV
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-tight text-white">
                  Air<span className="text-sky-400">Vault</span>
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {company.name}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Omnichannel B2B & trade supply platform for residential, commercial, and
              industrial HVAC spare parts across Australia.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
              <span>ABN: {company.abn} • ARCtick Ready</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              HVAC Categories
            </h3>
            <ul className="space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="text-slate-400 transition hover:text-sky-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trade Portal Links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Trade Portal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="text-slate-400 transition hover:text-sky-400">
                  Browse All Parts
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 transition hover:text-sky-400">
                  Open a Trade Account
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-slate-400 transition hover:text-sky-400">
                  Track Orders & Dispatch
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="text-slate-400 transition hover:text-sky-400">
                  Express Checkout
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-400 transition hover:text-sky-400">
                  Staff Admin Console
                </Link>
              </li>
            </ul>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <Truck className="h-4 w-4 text-sky-400 shrink-0" />
              <span>Australia Post & StarTrack integrated dispatch</span>
            </div>
          </div>

          {/* Guildford Trade Counter */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Guildford Trade Counter
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>{company.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <a href={company.phoneHref} className="hover:text-white transition">
                  {company.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <a href={`mailto:${company.email}`} className="hover:text-white transition">
                  {company.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>{company.hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-950/80">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-4 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {company.name} ({company.suburb}). All rights reserved.
          </p>
          <p>Prices shown in AUD (ex-GST unless stated). Trade accounts verified via ABN.</p>
        </div>
      </div>
    </footer>
  );
}
