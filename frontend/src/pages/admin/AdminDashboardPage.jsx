import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { DollarSign, Package, ClipboardList, AlertTriangle, ArrowRight } from 'lucide-react';
import { setOrders } from '../../redux/orderSlice';
import { fetchProducts } from '../../redux/productSlice';
import { orderService } from '../../services/orderService';
import { adminService } from '../../services/shippingService';
import { formatAUD, formatDate } from '../../utils/formatters';
import StatCard from '../../components/admin/StatCard';
import OrderStatusBadge from '../../components/admin/OrderStatusBadge';
import Button from '../../components/common/Button';

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const { items: products } = useSelector((state) => state.products);
  const { items: orders } = useSelector((state) => state.orders);
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts());
    adminService
      .getDashboardStats()
      .then((data) => {
        if (data?.stats) setLiveStats(data.stats);
      })
      .catch(() => {});
    orderService
      .getAllOrders()
      .then((data) => {
        if (Array.isArray(data?.orders)) dispatch(setOrders(data.orders));
      })
      .catch(() => {});
  }, [dispatch]);

  const revenue = liveStats?.revenue ?? orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
  const totalOrders = liveStats?.totalOrders ?? orders.length;
  const totalProducts = liveStats?.totalProducts ?? products.length;
  const lowStock = products.filter((p) => p.stock <= 15);
  const lowStockCount = liveStats?.lowStockCount ?? lowStock.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Guildford Operations Overview</h1>
          <p className="text-sm text-slate-500">
            {liveStats
              ? 'Connected to live MongoDB operations data.'
              : 'Preview mode — connect backend API & sign in as admin for live stats.'}
          </p>
        </div>
        <Link to="/admin/products">
          <Button rightIcon={ArrowRight}>Manage Inventory</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Order Revenue"
          value={formatAUD(revenue)}
          delta={liveStats ? 'Live MongoDB total' : '+14.2% vs last week'}
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          label="Active Orders"
          value={totalOrders}
          delta="AusPost & StarTrack queue"
          icon={ClipboardList}
          tone="sky"
        />
        <StatCard
          label="Catalogued SKUs"
          value={totalProducts}
          delta="6 HVAC categories"
          icon={Package}
          tone="indigo"
        />
        <StatCard
          label="Low Stock Alerts"
          value={lowStockCount}
          delta="≤ 15 units remaining"
          icon={AlertTriangle}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="card-surface overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-bold text-slate-900">Recent Trade Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-sky-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Trade Account</th>
                  <th className="px-5 py-3">Carrier</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{order.carrier}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                      {formatAUD(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="mb-4 text-base font-bold text-slate-900">Low Stock Watchlist</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-slate-500">All Guildford shelves are well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-3"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-xs font-bold text-slate-900">{p.name}</p>
                    <p className="font-mono text-[11px] text-slate-500">{p.sku}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
