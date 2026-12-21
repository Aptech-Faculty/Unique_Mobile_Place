import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Package, UserRound } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonBlock } from '../components/common/Loaders';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useSettings } from '../context/SettingsContext';
import { orderService } from '../services/shopService';
import { formatDate, formatPrice } from '../utils/format';

export default function AccountOverview() {
  const { user } = useAuth();
  const { count } = useWishlist();
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    orderService
      .myOrders({ limit: 3 })
      .then(({ data }) => {
        if (ignore) return;
        setOrders(data.data.orders);
        setTotalOrders(data.data.pagination.total);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const stats = [
    { icon: Package, label: 'Orders placed', value: totalOrders, to: '/account/orders' },
    { icon: Heart, label: 'Wishlist items', value: count, to: '/account/wishlist' },
    { icon: MapPin, label: 'Saved addresses', value: user?.addresses?.length || 0, to: '/account/addresses' },
    { icon: UserRound, label: 'Member since', value: formatDate(user?.createdAt), to: '/account/profile' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-line bg-gradient-to-r from-primary-light/70 to-white p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-dark">Dashboard</p>
        <h2 className="mt-2 font-display text-xl font-semibold">Hello, {user?.fullName?.split(' ')[0]} 👋</h2>
        <p className="mt-1 text-sm text-muted">Track your orders, manage addresses and keep your details up to date.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="rounded-card border border-line bg-white p-4 transition-colors hover:border-primary">
            <stat.icon className="h-5 w-5 text-primary-dark" />
            <p className="mt-3 font-display text-lg font-semibold leading-tight">{stat.value}</p>
            <p className="text-xs text-muted">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-card border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-sm font-semibold">Recent orders</h3>
          <Link to="/account/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-primary-dark hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 2 }).map((_, i) => <SkeletonBlock key={i} className="h-16" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            You haven't placed an order yet.{' '}
            <Link to="/shop" className="font-semibold text-primary-dark hover:underline">Start shopping</Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {orders.map((order) => (
              <li key={order._id}>
                <Link to={`/account/orders/${order._id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-surface/60">
                  <div>
                    <p className="text-sm font-semibold">{order.orderNumber}</p>
                    <p className="text-xs text-muted">{formatDate(order.createdAt)} · {order.items.length} item{order.items.length === 1 ? '' : 's'}</p>
                  </div>
                  <StatusBadge status={order.orderStatus} />
                  <p className="text-sm font-semibold">{formatPrice(order.totalAmount, settings.currency)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
