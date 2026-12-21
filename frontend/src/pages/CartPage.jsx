import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';
import QuantityInput from '../components/common/QuantityInput';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';

export default function CartPage() {
  const { items, subtotal, itemCount, updateQuantity, removeItem } = useCart();
  const { settings } = useSettings();
  const shipping = settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const tax = Math.round(((subtotal * (settings.taxRate || 0)) / 100 + Number.EPSILON) * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Shopping cart' }]} />
      <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Shopping cart</h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add products to your cart and they will show up here."
            action="/shop"
            actionLabel="Start shopping"
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="overflow-hidden rounded-card border border-line bg-white">
            <div className="hidden grid-cols-[1fr_140px_120px_40px] gap-4 border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted sm:grid">
              <span>Product</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Total</span>
              <span />
            </div>
            <ul className="divide-y divide-line">
              {items.map((item) => {
                const p = item.product;
                if (!p) return null;
                const unit = p.finalPrice ?? p.discountPrice ?? p.price;
                return (
                  <li key={p._id} className="grid gap-4 px-4 py-4 sm:grid-cols-[1fr_140px_120px_40px] sm:items-center sm:px-5">
                    <div className="flex gap-3">
                      <Link to={`/product/${p.slug}`} className="h-20 w-20 shrink-0 rounded-lg border border-line bg-surface p-1.5">
                        <img src={resolveImage(p.images?.[0])} alt={p.name} className="h-full w-full object-contain" />
                      </Link>
                      <div className="min-w-0">
                        {p.brand?.name && <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{p.brand.name}</p>}
                        <Link to={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium hover:text-primary-dark">{p.name}</Link>
                        <p className="mt-1 text-xs text-muted">{formatPrice(unit, settings.currency)} each</p>
                        {p.stock <= 5 && p.stock > 0 && <p className="mt-1 text-[11px] font-medium text-amber-600">Only {p.stock} left</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-center">
                      <span className="text-xs text-muted sm:hidden">Quantity</span>
                      <QuantityInput size="sm" value={item.quantity} max={p.stock || 99} onChange={(q) => updateQuantity(p._id, q)} />
                    </div>
                    <div className="flex items-center justify-between sm:justify-end">
                      <span className="text-xs text-muted sm:hidden">Total</span>
                      <span className="text-sm font-semibold">{formatPrice(unit * item.quantity, settings.currency)}</span>
                    </div>
                    <button type="button" onClick={() => removeItem(p._id)} className="grid h-8 w-8 place-items-center justify-self-end rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Remove ${p.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-3">
              <Link to="/shop" className="text-sm font-medium text-ink hover:text-primary-dark">← Continue shopping</Link>
              <span className="text-xs text-muted">{itemCount} item{itemCount === 1 ? '' : 's'}</span>
            </div>
          </div>

          <aside className="h-fit rounded-card border border-line bg-white p-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal, settings.currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="font-medium">{shipping === 0 ? 'Free' : formatPrice(shipping, settings.currency)}</dd></div>
              {settings.taxRate > 0 && (
                <div className="flex justify-between"><dt className="text-muted">Tax ({settings.taxRate}%)</dt><dd className="font-medium">{formatPrice(tax, settings.currency)}</dd></div>
              )}
              <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-semibold">Estimated total</dt><dd className="font-display text-lg font-semibold">{formatPrice(total, settings.currency)}</dd></div>
            </dl>
            <Link to="/checkout" className="btn-primary mt-5 w-full">
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              The final total is recalculated on the server at checkout. Free delivery over {formatPrice(settings.freeShippingThreshold, settings.currency)}.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
