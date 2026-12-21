import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBlock } from '../components/common/Loaders';
import { useSettings } from '../context/SettingsContext';
import { orderService } from '../services/shopService';
import { formatDate, formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';
import { ORDER_STATUS_LABELS } from '../utils/constants';

const TABS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AccountOrders() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    orderService
      .myOrders({ page, limit: 8, ...(status !== 'all' ? { status } : {}) })
      .then(({ data }) => {
        if (ignore) return;
        setOrders(data.data.orders);
        setPagination(data.data.pagination);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page, status]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold">My orders</h2>
        <p className="mt-1 text-sm text-muted">Track every order from placement to delivery.</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => { setStatus(tab); setPage(1); }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
              status === tab ? 'bg-ink text-white' : 'border border-line bg-white text-ink/70 hover:border-ink'
            }`}
          >
            {tab === 'all' ? 'All orders' : ORDER_STATUS_LABELS[tab]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonBlock key={i} className="h-28" />)}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState icon={Package} title={status === 'all' ? 'No orders yet' : `No ${status} orders`} description="Your orders will appear here after checkout." action="/shop" actionLabel="Start shopping" />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order._id} to={`/account/orders/${order._id}`} className="block rounded-card border border-line bg-white p-4 transition-colors hover:border-primary sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{order.orderNumber}</p>
                  <p className="text-xs text-muted">Placed {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.orderStatus} />
                  <ChevronRight className="h-4 w-4 text-muted" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex -space-x-2">
                  {order.items.slice(0, 4).map((item, idx) => (
                    <span key={`${item.name}-${idx}`} className="h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-surface p-1">
                      <img src={resolveImage(item.image)} alt="" className="h-full w-full object-contain" />
                    </span>
                  ))}
                  {order.items.length > 4 && (
                    <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-surface text-[10px] font-semibold">+{order.items.length - 4}</span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">{order.items.length} item{order.items.length === 1 ? '' : 's'}</p>
                  <p className="text-sm font-semibold">{formatPrice(order.totalAmount, settings.currency)}</p>
                </div>
              </div>
            </Link>
          ))}
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
