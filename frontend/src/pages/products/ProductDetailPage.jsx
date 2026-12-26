import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ShoppingCart,
  Truck,
  ShieldAlert,
  CheckCircle2,
  Package,
  Minus,
  Plus,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { formatAUD, getEffectivePrice, calcDiscountPercent } from '../../utils/formatters';
import Breadcrumb from '../../components/common/Breadcrumb';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import placeholderImg from '../../assets/placeholder-part.svg';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [qty, setQty] = useState(1);
  const { items } = useSelector((state) => state.products);
  const { addItem, openDrawer } = useCart();
  const { user, isTrade } = useAuth();

  const product = items.find((p) => p._id === id || p.slug === id);

  if (!product) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Part not found</h1>
        <p className="mt-2 text-sm text-slate-500">This SKU may have been moved or retired.</p>
        <Link to="/products" className="mt-6 inline-block">
          <Button leftIcon={ArrowLeft}>Back to Catalogue</Button>
        </Link>
      </div>
    );
  }

  const price = getEffectivePrice(product, isTrade ? { ...user, isTradeApproved: true } : user);
  const discount = calcDiscountPercent(product.retailPrice, product.tradePrice);

  const handleAdd = () => {
    addItem(product, qty);
    toast.success(`Added ${qty} × ${product.sku} to cart`);
    openDrawer();
  };

  return (
    <div className="container-page py-8">
      <Breadcrumb
        items={[
          { label: 'Parts Catalogue', to: '/products' },
          { label: product.category, to: `/products?category=${product.category}` },
          { label: product.sku },
        ]}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <img
              src={product.image || placeholderImg}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = placeholderImg;
              }}
              className="h-80 w-full rounded-2xl bg-slate-100 object-cover sm:h-96"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="sky">{product.brand}</Badge>
              <span className="font-mono text-xs font-semibold text-slate-500">
                SKU: {product.sku}
              </span>
              {product.isBulky && <Badge tone="indigo">StarTrack Bulky</Badge>}
              {product.arcRequired && (
                <Badge tone="amber">
                  <ShieldAlert className="h-3 w-3" />
                  ARCtick Required
                </Badge>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            {/* Pricing box */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-black text-slate-900">{formatAUD(price)}</span>
                <span className="text-sm text-slate-500">ex GST (AUD)</span>
                {isTrade && discount > 0 && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      RRP {formatAUD(product.retailPrice)}
                    </span>
                    <Badge tone="amber">Save {discount}% Trade</Badge>
                  </>
                )}
              </div>
              {!isTrade && product.tradePrice < product.retailPrice && (
                <p className="mt-2 text-xs font-semibold text-amber-800">
                  Licensed trade price: {formatAUD(product.tradePrice)} ex GST —{' '}
                  <Link to="/register" className="underline">
                    sign up with your ABN
                  </Link>
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {product.stock} in stock at Guildford NSW
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-slate-400" />
                  Weight: {product.weightKg} kg
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-sky-600" />
                  {product.isBulky ? 'StarTrack Road Express' : 'AusPost eParcel / Express'}
                </span>
              </div>
            </div>

            {/* Qty + Add */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:bg-slate-100 rounded-l-xl cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-sm font-bold text-slate-900">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  className="p-3 text-slate-600 hover:bg-slate-100 rounded-r-xl cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                size="lg"
                leftIcon={ShoppingCart}
                disabled={product.stock <= 0}
                onClick={handleAdd}
                className="flex-1 min-w-[200px]"
              >
                Add {qty} to Order • {formatAUD(price * qty)}
              </Button>
            </div>

            {/* Specifications Table */}
            {product.specs && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                  Technical Specifications
                </h2>
                <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {Object.entries(product.specs).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm"
                    >
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-semibold text-slate-900 text-right">{v}</dd>
                    </div>
                  ))}
                  {product.warranty && (
                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm">
                      <dt className="text-slate-500">Warranty</dt>
                      <dd className="font-semibold text-slate-900 text-right">
                        {product.warranty}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
