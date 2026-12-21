import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgePercent, Banknote, CheckCircle2, ChevronLeft, CreditCard, Landmark, Smartphone, Truck } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { couponService, orderService } from '../services/shopService';
import { formatPrice } from '../utils/format';
import { resolveImage } from '../utils/images';
import { PAYMENT_METHOD_LABELS } from '../utils/constants';

const PAYMENT_OPTIONS = [
  { value: 'cod', label: 'Cash on Delivery', icon: Banknote, description: 'Pay the rider when your order arrives.' },
  { value: 'jazzcash', label: 'JazzCash', icon: Smartphone, description: 'Coming soon', disabled: true },
  { value: 'easypaisa', label: 'EasyPaisa', icon: Smartphone, description: 'Coming soon', disabled: true },
  { value: 'bank', label: 'Bank Transfer', icon: Landmark, description: 'Coming soon', disabled: true },
  { value: 'card', label: 'Card Payment', icon: CreditCard, description: 'Coming soon', disabled: true },
];

export default function CheckoutPage() {
  const { items, subtotal, refresh } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: '',
    city: '',
    postalCode: '',
    instructions: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');

  const discount = coupon?.discount || 0;
  const shipping = settings.freeShippingThreshold > 0 && subtotal - discount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const tax = Math.round((((subtotal - discount) * (settings.taxRate || 0)) / 100 + Number.EPSILON) * 100) / 100;
  const total = subtotal - discount + shipping + tax;

  const addresses = useMemo(() => user?.addresses || [], [user]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const chooseAddress = (id) => {
    setSelectedAddress(id);
    const addr = addresses.find((a) => a._id === id);
    if (addr) {
      setForm((f) => ({
        ...f,
        fullName: addr.fullName || f.fullName,
        phone: addr.phone || f.phone,
        address: addr.address || '',
        city: addr.city || '',
        postalCode: addr.postalCode || '',
      }));
    }
  };

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await couponService.validate(couponInput.trim(), subtotal);
      setCoupon({ code: data.data.code, discount: data.data.discount });
      toast.success(`Coupon ${data.data.code} applied`);
    } catch (err) {
      setCoupon(null);
      toast.error(err.friendlyMessage || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const required = ['fullName', 'phone', 'email', 'address', 'city'];
    const missing = required.find((k) => !String(form[k]).trim());
    if (missing) {
      toast.error('Please fill in all required delivery fields');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (items.length === 0) return;

    setPlacing(true);
    try {
      const { data } = await orderService.create({
        items: items.map((i) => ({ product: i.product._id, quantity: i.quantity })),
        shippingAddress: form,
        paymentMethod,
        couponCode: coupon?.code || '',
      });
      toast.success('Order placed successfully');
      await refresh();
      navigate(`/order-confirmation/${data.data.order._id}`, { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not place your order');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add products to your cart before checking out."
          action="/shop"
          actionLabel="Browse products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Checkout</h1>
        <Link to="/cart" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
          <ChevronLeft className="h-4 w-4" /> Back to cart
        </Link>
      </div>

      <form onSubmit={placeOrder} className="mt-6 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {/* Contact & delivery */}
          <section className="rounded-card border border-line bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Truck className="h-5 w-5 text-primary-dark" /> Delivery details
            </h2>

            {addresses.length > 0 && (
              <div className="mt-4">
                <label htmlFor="saved-address" className="label">Use a saved address</label>
                <select id="saved-address" value={selectedAddress} onChange={(e) => chooseAddress(e.target.value)} className="input">
                  <option value="">Enter a new address</option>
                  {addresses.map((a) => (
                    <option key={a._id} value={a._id}>{a.label} · {a.address}, {a.city}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-name" className="label">Full name *</label>
                <input id="checkout-name" value={form.fullName} onChange={set('fullName')} className="input" autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="label">Phone number *</label>
                <input id="checkout-phone" value={form.phone} onChange={set('phone')} className="input" autoComplete="tel" placeholder="03xx xxxxxxx" required />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-email" className="label">Email address *</label>
                <input id="checkout-email" type="email" value={form.email} onChange={set('email')} className="input" autoComplete="email" required />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-address" className="label">Delivery address *</label>
                <input id="checkout-address" value={form.address} onChange={set('address')} className="input" autoComplete="street-address" placeholder="House / street / area" required />
              </div>
              <div>
                <label htmlFor="checkout-city" className="label">City *</label>
                <input id="checkout-city" value={form.city} onChange={set('city')} className="input" autoComplete="address-level2" required />
              </div>
              <div>
                <label htmlFor="checkout-postal" className="label">Postal code</label>
                <input id="checkout-postal" value={form.postalCode} onChange={set('postalCode')} className="input" autoComplete="postal-code" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-notes" className="label">Additional instructions</label>
                <textarea id="checkout-notes" value={form.instructions} onChange={set('instructions')} rows={2} className="input resize-none" placeholder="Landmark, delivery notes…" />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-card border border-line bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <CreditCard className="h-5 w-5 text-primary-dark" /> Payment method
            </h2>
            <div className="mt-4 space-y-2">
              {PAYMENT_OPTIONS.map((option) => {
                const disabled = option.disabled || (!settings.codEnabled && option.value === 'cod');
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                      paymentMethod === option.value ? 'border-primary bg-primary-light/50' : 'border-line hover:border-ink/20'
                    } ${disabled ? 'cursor-not-allowed opacity-55' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={paymentMethod === option.value}
                      onChange={() => setPaymentMethod(option.value)}
                      disabled={disabled}
                      className="h-4 w-4 accent-[#15D8B3]"
                    />
                    <option.icon className="h-5 w-5 text-ink/70" />
                    <span className="flex-1">
                      <span className="block text-sm font-semibold">{PAYMENT_METHOD_LABELS[option.value] || option.label}</span>
                      <span className="block text-xs text-muted">{option.description}</span>
                    </span>
                    {option.value === 'cod' && !disabled && <span className="chip bg-emerald-50 text-emerald-700">Available</span>}
                  </label>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Online payment methods are prepared in the system but require payment-provider credentials before they can be enabled.
            </p>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-card border border-line bg-white p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-semibold">Your order</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => {
              const p = item.product;
              if (!p) return null;
              const unit = p.finalPrice ?? p.price;
              return (
                <li key={p._id} className="flex items-center gap-3">
                  <span className="relative h-14 w-14 shrink-0 rounded-lg border border-line bg-surface p-1">
                    <img src={resolveImage(p.images?.[0])} alt="" className="h-full w-full object-contain" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="line-clamp-2 font-medium">{p.name}</span>
                    <span className="mt-0.5 block text-muted">{formatPrice(unit, settings.currency)}</span>
                  </span>
                  <span className="text-xs font-semibold">{formatPrice(unit * item.quantity, settings.currency)}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-line pt-4">
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-primary-light px-3 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-medium"><BadgePercent className="h-4 w-4" /> {coupon.code}</span>
                <button type="button" onClick={() => { setCoupon(null); setCouponInput(''); }} className="text-xs font-medium text-muted hover:text-danger">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" className="input py-2.5" aria-label="Coupon code" />
                <button type="button" onClick={applyCoupon} disabled={couponLoading} className="shrink-0 rounded-xl border border-line px-4 text-sm font-semibold hover:border-ink disabled:opacity-50">
                  {couponLoading ? '…' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal, settings.currency)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Coupon discount</dt><dd>-{formatPrice(discount, settings.currency)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping, settings.currency)}</dd></div>
            {settings.taxRate > 0 && <div className="flex justify-between"><dt className="text-muted">Tax ({settings.taxRate}%)</dt><dd>{formatPrice(tax, settings.currency)}</dd></div>}
            <div className="flex justify-between border-t border-line pt-3"><dt className="font-semibold">Total</dt><dd className="font-display text-xl font-semibold">{formatPrice(total, settings.currency)}</dd></div>
          </dl>

          <button type="submit" disabled={placing} className="btn-primary mt-5 w-full">
            {placing ? 'Placing order…' : 'Place order'}
            {!placing && <CheckCircle2 className="h-4 w-4" />}
          </button>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            By placing this order you agree to our <Link to="/terms" className="underline">terms</Link>. Your details are used only to process and deliver the order.
          </p>
        </aside>
      </form>
    </div>
  );
}
