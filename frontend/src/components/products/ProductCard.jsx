import { Link } from 'react-router-dom';
import { ShoppingCart, PackageCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { formatAUD, getEffectivePrice, calcDiscountPercent } from '../../utils/formatters';
import Button from '../common/Button';
import Badge from '../common/Badge';
import placeholderImg from '../../assets/placeholder-part.svg';

export default function ProductCard({ product }) {
  const { addItem, openDrawer } = useCart();
  const { user, isTrade } = useAuth();

  const effectivePrice = getEffectivePrice(
    product,
    isTrade ? { ...user, isTradeApproved: true } : user
  );
  const tradeDiscount = calcDiscountPercent(product.retailPrice, product.tradePrice);
  const inStock = product.stock > 0;

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product, 1);
    toast.success(`Added ${product.sku} to cart`);
    openDrawer();
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative block overflow-hidden bg-slate-100">
        <img
          src={product.image || placeholderImg}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = placeholderImg;
          }}
          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isBulky && <Badge tone="indigo">StarTrack Bulky</Badge>}
          {isTrade && tradeDiscount > 0 && (
            <Badge tone="amber">Save {tradeDiscount}% Trade</Badge>
          )}
        </div>
        {product.arcRequired && (
          <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            <ShieldAlert className="h-3 w-3" />
            ARCtick Req
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            {product.brand}
          </span>
          <span className="font-mono text-[11px] text-slate-400">{product.sku}</span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 text-sm font-bold text-slate-900 transition-colors group-hover:text-sky-700"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          {inStock ? (
            <>
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-medium text-emerald-700">
                In stock ({product.stock} Guildford)
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              <span className="font-medium text-rose-600">Backorder</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between border-t border-slate-100 pt-3">
            <div>
              <p className="text-lg font-extrabold text-slate-900">
                {formatAUD(effectivePrice)}
                <span className="ml-1 text-[11px] font-normal text-slate-400">ex GST</span>
              </p>
              {isTrade && product.tradePrice < product.retailPrice && (
                <p className="text-xs text-slate-400 line-through">
                  RRP {formatAUD(product.retailPrice)}
                </p>
              )}
            </div>
            {!isTrade && product.tradePrice < product.retailPrice && (
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                Trade {formatAUD(product.tradePrice)}
              </span>
            )}
          </div>

          <Button
            fullWidth
            size="sm"
            disabled={!inStock}
            leftIcon={ShoppingCart}
            onClick={handleAdd}
          >
            {inStock ? 'Add to Order' : 'Out of Stock'}
          </Button>
        </div>
      </div>
    </div>
  );
}
