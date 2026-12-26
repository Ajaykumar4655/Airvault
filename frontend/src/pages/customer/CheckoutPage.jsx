import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Truck, CheckCircle2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { addOrderLocal } from '../../redux/orderSlice';
import { orderService } from '../../services/orderService';
import { SHIPPING_METHODS, AU_STATES } from '../../utils/constants';
import { formatAUD, getEffectivePrice } from '../../utils/formatters';
import Breadcrumb from '../../components/common/Breadcrumb';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import OrderSummary from '../../components/cart/OrderSummary';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isTrade } = useAuth();
  const {
    items,
    shippingMethodId,
    selectShipping,
    subtotal,
    shippingCost,
    gst,
    total,
    totalWeight,
    selectedMethod,
    emptyCart,
  } = useCart();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    company: user?.company || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.defaultAddress?.street || '',
    suburb: user?.defaultAddress?.suburb || '',
    state: user?.defaultAddress?.state || 'NSW',
    postcode: user?.defaultAddress?.postcode || '',
    poNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitLock.current || submitting) return;
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    const payload = {
      customerName: address.company || address.fullName || 'Trade Customer',
      email: address.email,
      phone: address.phone,
      poNumber: address.poNumber,
      shippingMethodId,
      weightKg: totalWeight,
      shippingAddress: {
        street: address.street,
        suburb: address.suburb,
        state: address.state,
        postcode: address.postcode,
      },
      items: items.map((i) => ({
        product: /^[a-f0-9]{24}$/i.test(i._id) ? i._id : undefined,
        sku: i.sku,
        name: i.name,
        qty: i.qty,
        price: getEffectivePrice(i, isTrade ? { ...user, isTradeApproved: true } : user),
      })),
    };

    try {
      const data = await orderService.createOrder(payload);
      if (data?.order) {
        dispatch(addOrderLocal(data.order));
        emptyCart();
        toast.success(`Order ${data.order.orderNumber} saved! Tracking: ${data.order.trackingNumber}`);
        navigate('/orders');
        return;
      }
    } catch {
      // Fallback to local state when backend/MongoDB isn't running
      const orderNum = `AV-2026-${Math.floor(1050 + Math.random() * 8900)}`;
      const tracking =
        selectedMethod.carrier === 'StarTrack'
          ? `ST${Math.floor(100000000 + Math.random() * 899999999)}AU`
          : selectedMethod.carrier === 'Australia Post'
          ? `AP${Math.floor(100000000 + Math.random() * 899999999)}AU`
          : `COUNTER-GDF-${Math.floor(10 + Math.random() * 89)}`;

      dispatch(
        addOrderLocal({
          _id: `ord-${Date.now()}`,
          orderNumber: orderNum,
          ...payload,
          status: 'confirmed',
          carrier: selectedMethod.carrier,
          trackingNumber: tracking,
          subtotal,
          gst,
          shippingCost,
          total,
          createdAt: new Date().toISOString(),
        })
      );
      emptyCart();
      toast.success(`Order ${orderNum} placed (preview mode — backend offline)`);
      navigate('/orders');
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-8">
      <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="mb-6 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Express Trade Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="card-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-sky-600" />
              Delivery / Job Site Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Contact Name"
                required
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              />
              <Input
                label="Company Name (Optional)"
                value={address.company}
                onChange={(e) => setAddress({ ...address, company: e.target.value })}
              />
              <Input
                label="Email for Tax Invoice"
                type="email"
                required
                value={address.email}
                onChange={(e) => setAddress({ ...address, email: e.target.value })}
              />
              <Input
                label="Mobile Phone"
                required
                placeholder="0412 345 678"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              />
              <Input
                label="Street Address"
                required
                containerClassName="sm:col-span-2"
                placeholder="Unit 4, 22 Industrial Ave"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
              />
              <Input
                label="Suburb"
                required
                placeholder="Parramatta"
                value={address.suburb}
                onChange={(e) => setAddress({ ...address, suburb: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">State</label>
                  <select
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    {AU_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Postcode"
                  required
                  placeholder="2150"
                  value={address.postcode}
                  onChange={(e) => setAddress({ ...address, postcode: e.target.value })}
                />
              </div>
              <Input
                label="Purchase Order / Job Reference (Optional)"
                containerClassName="sm:col-span-2"
                placeholder="JOB-2026-441"
                value={address.poNumber}
                onChange={(e) => setAddress({ ...address, poNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
              <Truck className="h-4 w-4 text-sky-600" />
              Select Dispatch Method (Australia Post / StarTrack)
            </h2>
            <div className="space-y-3">
              {SHIPPING_METHODS.map((method) => {
                const selected = method.id === shippingMethodId;
                const isFree = method.freeOver > 0 && subtotal >= method.freeOver;
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                      selected
                        ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={selected}
                        onChange={() => selectShipping(method.id)}
                        className="mt-1 h-4 w-4 text-sky-600"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {method.name}
                          <span className="ml-2 text-xs font-semibold text-sky-700">
                            {method.carrier}
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">{method.eta}</p>
                        {method.freeOver > 0 && (
                          <p className="mt-0.5 text-[11px] text-emerald-700">
                            Free on orders over {formatAUD(method.freeOver)} ex GST
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-slate-900">
                      {method.baseRate === 0 || isFree ? 'FREE' : formatAUD(method.baseRate)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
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
            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={submitting}
              disabled={items.length === 0}
              leftIcon={CheckCircle2}
            >
              Place Order • {formatAUD(total)}
            </Button>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
