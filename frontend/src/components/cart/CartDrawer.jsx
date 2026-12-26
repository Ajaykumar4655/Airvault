import { Link } from 'react-router-dom';
import { X, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatAUD } from '../../utils/formatters';
import CartItemRow from './CartItemRow';
import Button from '../common/Button';

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    changeQty,
    removeItem,
    subtotal,
    gst,
    shippingCost,
    total,
    totalWeight,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        onClick={closeDrawer}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-sky-600" />
            <h2 className="text-base font-bold text-slate-900">Your Trade Order</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">Your order cart is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Add compressors, capacitors, filters, or brassware to begin checkout.
              </p>
              <Link to="/products" onClick={closeDrawer} className="mt-5">
                <Button size="sm">Browse Parts</Button>
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <CartItemRow
                key={item._id}
                item={item}
                compact
                onQtyChange={changeQty}
                onRemove={removeItem}
              />
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Est. parcel weight: <strong>{totalWeight} kg</strong> (Guildford NSW hub)</span>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (ex GST)</span>
                <span>{formatAUD(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Freight</span>
                <span>{shippingCost === 0 ? 'FREE' : formatAUD(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (10%)</span>
                <span>{formatAUD(gst)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Total (inc GST)</span>
                <span>{formatAUD(total)}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/checkout" onClick={closeDrawer}>
                <Button fullWidth rightIcon={ArrowRight}>
                  Proceed to Checkout
                </Button>
              </Link>
              <Link to="/cart" onClick={closeDrawer}>
                <Button fullWidth variant="outline" size="sm">
                  View Full Cart
                </Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
