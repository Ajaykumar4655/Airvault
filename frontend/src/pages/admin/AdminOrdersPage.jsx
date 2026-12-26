import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { setOrders, updateOrderStatusLocal } from '../../redux/orderSlice';
import { orderService } from '../../services/orderService';
import { formatAUD, formatDateTime } from '../../utils/formatters';
import OrderStatusBadge from '../../components/admin/OrderStatusBadge';

const STATUSES = ['pending', 'confirmed', 'packing', 'dispatched', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const dispatch = useDispatch();
  const { items: orders } = useSelector((state) => state.orders);

  useEffect(() => {
    orderService
      .getAllOrders()
      .then((data) => {
        if (Array.isArray(data?.orders)) dispatch(setOrders(data.orders));
      })
      .catch(() => {});
  }, [dispatch]);

  const handleStatusChange = async (id, orderNumber, status) => {
    const isMongoId = /^[a-f0-9]{24}$/i.test(id);
    try {
      if (isMongoId) {
        await orderService.updateOrderStatus(id, { status });
      }
      dispatch(updateOrderStatusLocal({ id, status }));
      toast.success(`${orderNumber} marked as ${status}`);
    } catch {
      dispatch(updateOrderStatusLocal({ id, status }));
      toast.success(`${orderNumber} marked as ${status} (preview mode)`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Orders & Dispatch Queue</h1>
        <p className="text-sm text-slate-500">
          Update fulfilment stages for Australia Post, StarTrack, and Guildford counter pickups.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Placed</th>
                <th className="px-5 py-3">Carrier / Tracking</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-400">{order.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-xs font-semibold text-slate-800">{order.carrier}</p>
                    <p className="font-mono text-[11px] text-sky-700">{order.trackingNumber}</p>
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                    {formatAUD(order.total)}
                  </td>
                  <td className="px-5 py-3.5">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order._id, order.orderNumber, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium capitalize focus:border-sky-500 focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
