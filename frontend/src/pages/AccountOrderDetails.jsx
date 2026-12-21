import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Circle, MapPin, Wallet, XCircle } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { PageLoader } from '../components/common/Loaders';
import EmptyState from '../components/common/EmptyState';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/shopService';
import { formatDateTime, formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../utils/constants';

export default function AccountOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    setLoading(true);
    orderService
      .myOrder(id)
      .then(({ data }) => setOrder(data.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const cancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await orderService.cancel(id, 'Cancelled by customer');
      setOrder(data.data.order);
      toast.success('Order cancelled');
      setConfirmOpen(false);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not cancel the order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading order…" />;
  if (!order) {
    return <EmptyState title="Order not found" description="This order doesn't exist in your account." action="/account/orders" actionLabel="Back to my orders" />;
  }

  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);
  const activeIndex = ORDER_STATUS_FLOW.indexOf(order.orderStatus);

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => navigate('/account/orders')} className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft className="h-4 w-4" /> Back to my orders
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">{order.orderNumber}</h2>
          <p className="mt-1 text-xs text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.orderStatus} />
          {canCancel && (
            <button type="button" onClick={() => setConfirmOpen(true)} className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-danger hover:bg-red-50">
              Cancel order
            </button>
          )}
        </div>
      </div>

      {order.orderStatus === 'cancelled' ? (
        <div className="flex items-start gap-2 rounded-card border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">This order was cancelled</p>
            {order.cancelReason && <p className="mt-1 text-xs">{order.cancelReason}</p>}
          </div>
        </div>
      ) : (
        <div className="rounded-card border border-line bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            {ORDER_STATUS_FLOW.map((status, idx) => {
              const done = idx <= activeIndex;
              return (
                <div key={status} className="flex flex-1 items-center gap-2.5 sm:flex-col sm:gap-2 sm:text-center">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${done ? 'bg-primary text-ink' : 'bg-surface text-muted'}`}>
                    {done ? <Check className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
                  </span>
                  <div className="sm:order-2">
                    <p className={`text-xs font-medium ${done ? 'text-ink' : 'text-muted'}`}>{ORDER_STATUS_LABELS[status]}</p>
                  </div>
                  {idx < ORDER_STATUS_FLOW.length - 1 && <span className={`hidden h-px flex-1 sm:order-3 sm:block ${idx < activeIndex ? 'bg-primary' : 'bg-line'}`} />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-card border border-line bg-white">
        <h3 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Items ({order.items.length})</h3>
        <ul className="divide-y divide-line">
          {order.items.map((item, idx) => (
            <li key={`${item.product}-${idx}`} className="flex items-center gap-3 px-5 py-3.5">
              <span className="h-14 w-14 shrink-0 rounded-lg border border-line bg-surface p-1">
                <img src={resolveImage(item.image)} alt="" className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-medium">{item.name}</span>
                <span className="text-xs text-muted">{item.sku} · Qty {item.quantity}</span>
              </span>
              <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity, settings.currency)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal, settings.currency)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{formatPrice(order.discount, settings.currency)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost, settings.currency)}</dd></div>
          {order.tax > 0 && <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd>{formatPrice(order.tax, settings.currency)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.totalAmount, settings.currency)}</dd></div>
        </dl>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-card border border-line bg-white p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary-dark" /> Delivery address</p>
          <p className="mt-2 text-muted">{order.shippingAddress.fullName}</p>
          <p className="text-muted">{order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
          <p className="text-muted">{order.shippingAddress.phone}</p>
          {order.shippingAddress.instructions && <p className="mt-1 text-xs italic text-muted">“{order.shippingAddress.instructions}”</p>}
        </div>
        <div className="rounded-card border border-line bg-white p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Wallet className="h-4 w-4 text-primary-dark" /> Payment</p>
          <p className="mt-2 text-muted">{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</p>
          <p className="text-muted capitalize">Status: {order.paymentStatus}</p>
        </div>
      </div>

      <div className="rounded-card border border-line bg-white p-5">
        <h3 className="text-sm font-semibold">Order timeline</h3>
        <ol className="mt-3 space-y-3">
          {order.statusHistory.map((h, idx) => (
            <li key={`${h.status}-${idx}`} className="flex gap-3 text-sm">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
              <div>
                <p className="font-medium capitalize">{ORDER_STATUS_LABELS[h.status] || h.status}</p>
                <p className="text-xs text-muted">{formatDateTime(h.changedAt)}{h.note ? ` · ${h.note}` : ''}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="text-center">
        <Link to="/shop" className="text-sm font-semibold text-primary-dark hover:underline">Continue shopping →</Link>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={cancelOrder}
        loading={cancelling}
        title="Cancel this order?"
        message="The items will be returned to stock and this cannot be undone. You can place a new order any time."
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep order"
      />
    </div>
  );
}
