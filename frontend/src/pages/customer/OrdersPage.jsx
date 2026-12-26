import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Truck, Package, Calendar } from 'lucide-react';
import { setOrders } from '../../redux/orderSlice';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../hooks/useAuth';
import { formatAUD, formatDateTime } from '../../utils/formatters';
import Breadcrumb from '../../components/common/Breadcrumb';
import OrderStatusBadge from '../../components/admin/OrderStatusBadge';
import Loader from '../../components/common/Loader';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { items: orders } = useSelector((state) => state.orders);
  const { isAuthenticated, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    setLoading(true);
    const fetcher = isAdmin ? orderService.getAllOrders : orderService.getMyOrders;
    fetcher()
      .then((data) => {
        if (active && Array.isArray(data?.orders) && data.orders.length > 0) {
          dispatch(setOrders(data.orders));
        }
      })
      .catch(() => {
        // Keep current Redux orders when backend is unavailable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dispatch, isAuthenticated, isAdmin]);

  return (
    <div className="container-page py-8">
      <Breadcrumb items={[{ label: 'Orders & Dispatch Tracking' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Orders & Dispatch Tracking
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track Australia Post, StarTrack consignments, and Guildford counter pickups.
        </p>
      </div>

      {loading ? (
        <Loader label="Syncing live order status..." />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card-surface overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Order
                    </p>
                    <p className="font-mono text-sm font-bold text-slate-900">
                      {order.orderNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Placed
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Total (inc GST)
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">
                      {formatAUD(order.total)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
                    <Truck className="h-3.5 w-3.5 text-sky-600" />
                    <span>{order.carrier}</span>
                    <span className="font-mono text-sky-700">{order.trackingNumber}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4">
                <ul className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <Package className="h-4 w-4 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{item.name}</p>
                          <p className="font-mono text-xs text-slate-400">
                            {item.sku} • Qty {item.qty}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-slate-800">
                        {formatAUD(item.price * item.qty)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
