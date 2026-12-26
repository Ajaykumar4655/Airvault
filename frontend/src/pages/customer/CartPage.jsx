import { Link } from 'react-router-dom';
import { ArrowRight, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import CartItemRow from '../../components/cart/CartItemRow';
import OrderSummary from '../../components/cart/OrderSummary';
import Breadcrumb from '../../components/common/Breadcrumb';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function CartPage() {
  const {
    items,
    changeQty,
    removeItem,
    emptyCart,
    subtotal,
    shippingCost,
    gst,
    total,
    totalWeight,
    selectedMethod,
  } = useCart();

  return (
    <div className="container-page py-8">
      <Breadcrumb items={[{ label: 'Order Cart' }]} />
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Your Trade Cart</h1>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" leftIcon={Trash2} onClick={emptyCart}>
            Clear Cart
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No HVAC parts in your cart yet"
          description="Browse compressors, fan motors, capacitors, filtration media, and refrigeration brassware."
          actionLabel="Explore Catalogue"
          onAction={() => (window.location.href = '/products')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface p-5 sm:p-6 lg:col-span-8">
            {items.map((item) => (
              <CartItemRow
                key={item._id}
                item={item}
                onQtyChange={changeQty}
                onRemove={removeItem}
              />
            ))}
          </div>

          <div className="lg:col-span-4">
            <OrderSummary
              subtotal={subtotal}
              shippingCost={shippingCost}
              gst={gst}
              total={total}
              totalWeight={totalWeight}
              carrierName={selectedMethod?.carrier}
            >
              <Link to="/checkout">
                <Button fullWidth size="lg" rightIcon={ArrowRight}>
                  Proceed to Checkout
                </Button>
              </Link>
              <Link to="/products" className="mt-2 block">
                <Button fullWidth variant="outline">
                  Continue Shopping
                </Button>
              </Link>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  );
}
