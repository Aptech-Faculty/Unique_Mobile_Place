import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { formatDate, formatPrice } from '../utils/format';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../utils/constants';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const toast = useToast();
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const debounced = useDebounce(search, 350);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    adminService
      .orders({ page, limit: 10, status: status || undefined, search: debounced || undefined })
      .then(({ data }) => {
        if (ignore) return;
        setOrders(data.data.orders);
        setPagination(data.data.pagination);
      })
      .catch((err) => {
        if (!ignore) toast.error(err.friendlyMessage || 'Could not load orders');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page, status, debounced, toast]);

  return (
    <div>
      <AdminPageHeader title="Orders" description={`${pagination.total} order${pagination.total === 1 ? '' : 's'} placed in the store.`} />

      <div className="rounded-card border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by order number, customer, phone or email…"
              aria-label="Search orders"
              className="input py-2.5 pl-10"
            />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-lg border border-line px-3 py-2.5 text-xs" aria-label="Filter by order status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 5 }).map((_, i) => <SkeletonBlock key={i} className="h-14" />)}</div>
        ) : orders.length === 0 ? (
          <div className="p-6"><EmptyState title="No orders found" description="Orders placed by customers will appear here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm">{order.user?.fullName || order.shippingAddress?.fullName}</p>
                      <p className="text-xs text-muted">{order.shippingAddress?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{order.items.length}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs">{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</p>
                      <p className={`text-[11px] capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-muted'}`}>{order.paymentStatus}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(order.totalAmount, settings.currency)}</td>
                    <td className="px-4 py-3"><StatusBadge status={order.orderStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/admin/orders/${order._id}`} className="inline-grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`View order ${order.orderNumber}`}>
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-line p-3"><Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} /></div>
      </div>
    </div>
  );
}
