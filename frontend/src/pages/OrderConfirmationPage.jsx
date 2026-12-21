import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Package, Wallet } from 'lucide-react';
import { PageLoader } from '../components/common/Loaders';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import { orderService } from '../services/shopService';
import { useSettings } from '../context/SettingsContext';
import { formatDateTime, formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';
import { PAYMENT_METHOD_LABELS } from '../utils/constants';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { settings } = useSettings();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    orderService
      .myOrder(id)
      .then(({ data }) => {
        if (!ignore) setOrder(data.data.order);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading your order…" />;
  if (!order) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Order not found" description="We could not find this order in your account." action="/account/orders" actionLabel="View my orders" />
      </div>
    );
  }

  return (
    <div className="container-page max-w-3xl py-10">
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-light text-primary-dark">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Thank you for your order!</h1>
        <p className="mt-2 text-sm text-muted">
          Your order <span className="font-semibold text-ink">{order.orderNumber}</span> has been placed and is awaiting confirmation.
        </p>
        <div className="mt-3 flex justify-center">
          <StatusBadge status={order.orderStatus} />
        </div>
      </div>

      <div className="mt-8 rounded-card border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <p className="text-sm font-semibold">Order details</p>
          <p className="text-xs text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={`${item.product}-${item.name}`} className="flex items-center gap-3 px-5 py-3">
              <span className="h-14 w-14 shrink-0 rounded-lg border border-line bg-surface p-1">
                <img src={resolveImage(item.image)} alt="" className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-medium">{item.name}</span>
                <span className="text-xs text-muted">Qty {item.quantity} · {formatPrice(item.price, settings.currency)} each</span>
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

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-line bg-white p-5 text-sm">
          <p className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary-dark" /> Delivery address</p>
          <p className="mt-2 text-muted">{order.shippingAddress.fullName}</p>
          <p className="text-muted">{order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
          <p className="text-muted">{order.shippingAddress.phone}</p>
        </div>
        <div className="rounded-card border border-line bg-white p-5 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Wallet className="h-4 w-4 text-primary-dark" /> Payment</p>
          <p className="mt-2 text-muted">{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</p>
          <p className="text-muted capitalize">Payment status: {order.paymentStatus}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/account/orders" className="btn-primary"><Package className="h-4 w-4" /> View my orders</Link>
        <Link to="/shop" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}
