import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Truck,
  ShieldCheck,
  Clock,
  Phone,
  ArrowRight,
  BadgeCheck,
  MapPin,
  Wrench,
} from 'lucide-react';
import { CATEGORIES, COMPANY } from '../utils/constants';
import CategoryCard from '../components/products/CategoryCard';
import ProductGrid from '../components/products/ProductGrid';
import Button from '../components/common/Button';

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'AusPost & StarTrack Dispatch',
    desc: 'Automated shipping labels & same-day dispatch before 2:00pm AEST from Guildford.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified Trade Pricing',
    desc: 'Instant ABN trade tiers on compressors, ECM motors, filters, capacitors & brassware.',
  },
  {
    icon: Clock,
    title: '45-Min Counter Pickup',
    desc: 'Order online on-site and collect straight from 42 Woodville Rd, Guildford NSW 2161.',
  },
  {
    icon: ShieldCheck,
    title: 'Licensed Trade Ready',
    desc: 'ARCtick verification fields, ATO GST invoices & full manufacturer warranties.',
  },
];

export default function HomePage() {
  const { items: products } = useSelector((state) => state.products);
  const featured = products.filter((p) => p.isFeatured).slice(0, 8);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #0284c7 0%, transparent 45%), radial-gradient(circle at 80% 70%, #0ea5e9 0%, transparent 40%)',
          }}
        />
        <div className="container-page relative py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
                <MapPin className="h-3.5 w-3.5" />
                {COMPANY.name} • {COMPANY.suburb}
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Fast HVAC Spare Parts.{' '}
                <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
                  Built for Aussie Trades.
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Skip counter queues and paper invoices. Order compressors, air filtration
                media, fan motors, run capacitors, and refrigeration brassware 24/7 with live
                trade pricing and Australia Post / StarTrack dispatch.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/products">
                  <Button size="lg" rightIcon={ArrowRight}>
                    Browse Parts Catalogue
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="lg" variant="trade">
                    Open Trade Account
                  </Button>
                </Link>
                <a href={COMPANY.phoneHref}>
                  <Button
                    size="lg"
                    variant="darkOutline"
                    leftIcon={Phone}
                  >
                    {COMPANY.phone}
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-sm shadow-2xl">
                <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Live Dispatch Status
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Guildford Open
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-2xl font-black text-white">1,167+</p>
                    <p className="mt-1 text-xs text-slate-400">In-stock HVAC SKUs</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-2xl font-black text-sky-400">2:00 PM</p>
                    <p className="mt-1 text-xs text-slate-400">Same-day dispatch cutoff</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-2xl font-black text-amber-400">Up to 32%</p>
                    <p className="mt-1 text-xs text-slate-400">Verified trade savings</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-2xl font-black text-emerald-400">45 Min</p>
                    <p className="mt-1 text-xs text-slate-400">Counter Click & Collect</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-800/80 px-3.5 py-2.5 text-xs text-slate-300">
                  <Wrench className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>Residential • Commercial • Industrial HVAC-R</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page pt-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Spare Parts Catalogue
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800"
          >
            View all parts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-page pt-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Fast-Moving Stock
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Popular Trade Essentials
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800"
          >
            See full inventory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ProductGrid products={featured} />
      </section>

      {/* B2B Trade CTA */}
      <section className="container-page pt-16">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-300">
                Licensed Australian HVAC-R Contractors
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Unlock instant wholesale trade pricing with your ABN
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                Replace manual phone quotes and paper dockets. Save job lists, reorder
                capacitors & filters in seconds, and track every StarTrack consignment live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button size="lg" variant="trade" rightIcon={ArrowRight}>
                  Apply for Trade Access
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="darkOutline">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
