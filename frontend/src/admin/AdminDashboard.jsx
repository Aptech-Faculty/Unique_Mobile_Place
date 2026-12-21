import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  AlertTriangle, ArrowUpRight, Boxes, CheckCircle2, Clock, Package, ShoppingCart, Users, Wallet,
} from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonBlock } from '../components/common/Loaders';
import { adminService } from '../services/adminService';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatPrice, titleCase } from '../utils/format';
import { resolveImage } from '../utils/images';

const PIE_COLORS = ['#15D8B3', '#0F172A', '#F59E0B', '#6366F1', '#8B5CF6', '#EF4444'];

function StatCard({ icon: Icon, label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'bg-white border-line',
    primary: 'bg-primary-light border-primary/30',
    warning: 'bg-amber-50 border-amber-200',
    dark: 'bg-ink border-ink text-white',
  };
  return (
    <div className={`rounded-card border p-4 ${tones[tone]}`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs font-medium ${tone === 'dark' ? 'text-white/60' : 'text-muted'}`}>{label}</p>
        <Icon className={`h-4 w-4 ${tone === 'dark' ? 'text-primary' : 'text-primary-dark'}`} />
      </div>
      <p className="mt-2 font-display text-xl font-semibold leading-tight sm:text-2xl">{value}</p>
      {hint && <p className={`mt-1 text-[11px] ${tone === 'dark' ? 'text-white/50' : 'text-muted'}`}>{hint}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { settings } = useSettings();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    adminService
      .dashboard()
      .then(({ data: res }) => {
        if (!ignore) setData(res.data);
      })
      .catch((err) => {
        if (!ignore) toast.error(err.friendlyMessage || 'Could not load dashboard');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [toast]);

  if (loading) {
    return (
      <div>
        <AdminPageHeader title="Dashboard" description="A live overview of your store." />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonBlock key={i} className="h-24" />)}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <SkeletonBlock className="h-72" />
          <SkeletonBlock className="h-72" />
        </div>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-muted">Dashboard data is unavailable.</p>;

  const t = data.totals;
  const statusData = data.orderStatusBreakdown.map((s) => ({ name: titleCase(s.status), value: s.count }));

  return (
    <div>
      <AdminPageHeader title="Dashboard" description="A live overview of your store.">
        <Link to="/admin/products/new" className="btn-primary px-4 py-2 text-xs">Add product</Link>
      </AdminPageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Total revenue" value={formatPrice(t.revenue, settings.currency)} hint="All non-cancelled orders" tone="dark" />
        <StatCard icon={ShoppingCart} label="Total orders" value={t.orders} hint={`${t.pendingOrders} pending`} tone="primary" />
        <StatCard icon={Users} label="Customers" value={t.customers} hint="Registered customer accounts" />
        <StatCard icon={Boxes} label="Products" value={t.products} hint="In the catalogue" />
        <StatCard icon={Clock} label="Pending orders" value={t.pendingOrders} hint="Awaiting confirmation" tone={t.pendingOrders ? 'warning' : 'default'} />
        <StatCard icon={CheckCircle2} label="Delivered orders" value={t.completedOrders} hint="Completed" />
        <StatCard icon={AlertTriangle} label="Low stock" value={t.lowStockProducts} hint="5 units or fewer" tone={t.lowStockProducts ? 'warning' : 'default'} />
        <StatCard icon={Package} label="Revenue this month" value={formatPrice(data.monthlyRevenue.at(-1)?.revenue || 0, settings.currency)} hint="From the chart below" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-card border border-line bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Sales overview</h2>
              <p className="text-xs text-muted">Revenue over the last 6 months</p>
            </div>
            <span className="chip bg-primary-light text-primary-dark"><ArrowUpRight className="h-3 w-3" /> PKR</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyRevenue} margin={{ top: 4, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#15D8B3" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#15D8B3" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                <Tooltip formatter={(v) => formatPrice(v, settings.currency)} contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#15D8B3" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-line bg-white p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Order status</h2>
          <p className="text-xs text-muted">Distribution of all orders</p>
          <div className="h-64 w-full">
            {statusData.length === 0 ? (
              <p className="grid h-full place-items-center text-xs text-muted">No orders yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {statusData.map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {statusData.map((entry, index) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-line bg-white p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Monthly orders</h2>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyRevenue} margin={{ top: 0, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F1" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="orders" fill="#0F172A" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-line bg-white p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Category performance</h2>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryPerformance} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F1" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#374151' }} axisLine={false} tickLine={false} width={100} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="sold" name="Units sold" fill="#15D8B3" radius={[0, 6, 6, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-card border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-semibold">Recent orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-primary-dark hover:underline">View all</Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentOrders.map((order) => (
                <li key={order._id}>
                  <Link to={`/admin/orders/${order._id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface/60">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{order.orderNumber}</p>
                      <p className="truncate text-xs text-muted">{order.user?.fullName || 'Customer'} · {formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.orderStatus} />
                      <span className="text-sm font-semibold">{formatPrice(order.totalAmount, settings.currency)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-card border border-line bg-white">
          <div className="border-b border-line px-5 py-3.5"><h2 className="text-sm font-semibold">Top selling products</h2></div>
          {data.topSellingProducts.length === 0 ? (
            <p className="p-6 text-sm text-muted">No products yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.topSellingProducts.map((p) => (
                <li key={p._id} className="flex items-center gap-3 px-5 py-3">
                  <span className="h-10 w-10 shrink-0 rounded-lg border border-line bg-surface p-1">
                    <img src={resolveImage(p.images?.[0])} alt="" className="h-full w-full object-contain" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted">{p.soldCount} sold · {p.stock} in stock</p>
                  </div>
                  <span className="text-xs font-semibold">{formatPrice(p.finalPrice, settings.currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
