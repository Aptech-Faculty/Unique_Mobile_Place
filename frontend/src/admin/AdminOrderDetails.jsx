import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, User, Wallet } from 'lucide-react';
import AdminPageHeader from '../components/admin/AdminPageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { PageLoader } from '../components/common/Loaders';
import EmptyState from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { adminService } from '../services/adminService';
import { formatDateTime, formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../utils/constants';

const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function AdminOrderDetails() {
  const { id } = useParams();
  const toast = useToast();
  const { settings } = useSettings();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nextStatus, setNextStatus] = useState('');
  const [note, setNote] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminService
      .order(id)
      .then(({ data }) => {
        setOrder(data.data.order);
        setPaymentStatus(data.data.order.paymentStatus);
        setNextStatus(TRANSITIONS[data.data.order.orderStatus]?.[0] || '');
      })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {};
      if (nextStatus && nextStatus !== order.orderStatus) payload.status = nextStatus;
      if (note.trim()) payload.note = note.trim();
      if (paymentStatus !== order.paymentStatus) payload.paymentStatus = paymentStatus;
      if (Object.keys(payload).length === 0) {
        toast.info('Nothing to update');
        return;
      }
      const { data } = await adminService.updateOrderStatus(id, payload);
      setOrder(data.data.order);
      setPaymentStatus(data.data.order.paymentStatus);
      setNextStatus(TRANSITIONS[data.data.order.orderStatus]?.[0] || '');
      setNote('');
      toast.success('Order updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update the order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading order…" />;
  if (!order) return <EmptyState title="Order not found" description="It may have been removed." action="/admin/orders" actionLabel="Back to orders" />;

  const allowed = TRANSITIONS[order.orderStatus] || [];

  return (
    <div>
      <AdminPageHeader title={`Order ${order.orderNumber}`} description={`Placed ${formatDateTime(order.createdAt)}`}>
        <Link to="/admin/orders" className="btn-outline px-4 py-2 text-xs"><ArrowLeft className="h-4 w-4" /> All orders</Link>
      </AdminPageHeader>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="rounded-card border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold">Items ({order.items.length})</h2>
              <StatusBadge status={order.orderStatus} />
            </div>
            <ul className="divide-y divide-line">
              {order.items.map((item, idx) => (
                <li key={`${item.product}-${idx}`} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="h-12 w-12 shrink-0 rounded-lg border border-line bg-surface p-1">
                    <img src={resolveImage(item.image)} alt="" className="h-full w-full object-contain" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted">{item.sku} · Qty {item.quantity} × {formatPrice(item.price, settings.currency)}</p>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity, settings.currency)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal, settings.currency)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{formatPrice(order.discount, settings.currency)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{formatPrice(order.shippingCost, settings.currency)}</dd></div>
              {order.tax > 0 && <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd>{formatPrice(order.tax, settings.currency)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.totalAmount, settings.currency)}</dd></div>
            </dl>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-white p-5 text-sm">
              <p className="flex items-center gap-2 font-semibold"><User className="h-4 w-4 text-primary-dark" /> Customer</p>
              <p className="mt-2 font-medium">{order.user?.fullName || order.shippingAddress.fullName}</p>
              <p className="text-muted">{order.user?.email || order.shippingAddress.email}</p>
              <p className="text-muted">{order.shippingAddress.phone}</p>
            </div>
            <div className="rounded-card border border-line bg-white p-5 text-sm">
              <p className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary-dark" /> Delivery address</p>
              <p className="mt-2 text-muted">{order.shippingAddress.address}</p>
              <p className="text-muted">{order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
              {order.shippingAddress.instructions && <p className="mt-1 text-xs italic text-muted">“{order.shippingAddress.instructions}”</p>}
            </div>
          </div>

          <div className="rounded-card border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Status history</h2>
            <ol className="mt-3 space-y-3">
              {order.statusHistory.map((h, idx) => (
                <li key={`${h.status}-${idx}`} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="font-medium">{ORDER_STATUS_LABELS[h.status] || h.status}</p>
                    <p className="text-xs text-muted">{formatDateTime(h.changedAt)}{h.note ? ` · ${h.note}` : ''}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-line bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Wallet className="h-4 w-4 text-primary-dark" /> Update order</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="order-status" className="label">Order status</label>
                <select id="order-status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="input py-2.5" disabled={allowed.length === 0}>
                  <option value={order.orderStatus}>Keep {ORDER_STATUS_LABELS[order.orderStatus]}</option>
                  {allowed.map((s) => <option key={s} value={s}>Move to {ORDER_STATUS_LABELS[s]}</option>)}
                </select>
                {allowed.length === 0 && <p className="mt-1 text-[11px] text-muted">This order has reached a final status.</p>}
              </div>
              <div>
                <label htmlFor="order-payment" className="label">Payment status</label>
                <select id="order-payment" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="input py-2.5">
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              <div>
                <label htmlFor="order-note" className="label">Note <span className="font-normal text-muted">(optional)</span></label>
                <input id="order-note" value={note} onChange={(e) => setNote(e.target.value)} className="input py-2.5" placeholder="e.g. Confirmed with customer" />
              </div>
              <button type="button" onClick={save} disabled={saving} className="btn-primary w-full">{saving ? 'Saving…' : 'Save changes'}</button>
              {nextStatus === 'cancelled' && <p className="text-[11px] text-amber-700">Cancelling restores the stock of every item in this order.</p>}
            </div>
          </div>

          <div className="rounded-card border border-line bg-white p-5 text-sm">
            <h2 className="text-sm font-semibold">Payment</h2>
            <p className="mt-2 text-muted">{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</p>
            <p className="text-muted capitalize">Status: {order.paymentStatus}</p>
            {order.couponCode && <p className="mt-2 text-xs">Coupon: <span className="font-semibold">{order.couponCode}</span></p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
