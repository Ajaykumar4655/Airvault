import { Link } from 'react-router-dom';
import { Cpu, Wind, Fan, Zap, Wrench, Gauge, ArrowRight } from 'lucide-react';

const ICON_MAP = { Cpu, Wind, Fan, Zap, Wrench, Gauge };

export default function CategoryCard({ category }) {
  const Icon = ICON_MAP[category.icon] || Wrench;

  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700 transition-colors group-hover:bg-sky-600 group-hover:text-white">
            <Icon className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
            {category.count} SKUs
          </span>
        </div>
        <h3 className="text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
          {category.name}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {category.shortDesc}
        </p>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 group-hover:gap-2 transition-all">
        Browse parts
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
