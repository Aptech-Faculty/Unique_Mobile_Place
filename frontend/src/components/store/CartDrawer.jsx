import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import QuantityInput from '../common/QuantityInput';
import { formatPrice } from '../../utils/format';
import { resolveImage } from '../../utils/images';

export default function CartDrawer() {
  const { items, subtotal, itemCount, isOpen, setIsOpen, updateQuantity, removeItem } = useCart();
  const { settings } = useSettings();
  const remaining = Math.max(0, (settings.freeShippingThreshold || 0) - subtotal);
  const progress = settings.freeShippingThreshold ? Math.min(100, (subtotal / settings.freeShippingThreshold) * 100) : 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[75]">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-lift"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <h2 className="font-display text-base font-semibold">
                Shopping cart <span className="ml-1 text-sm font-normal text-muted">({itemCount})</span>
              </h2>
              <button type="button" onClick={() => setIsOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface" aria-label="Close cart">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-light text-primary-dark">
                  <ShoppingBag className="h-7 w-7" />
                </span>
                <p className="font-medium">Your cart is empty</p>
                <p className="text-sm text-muted">Browse the store and add something you like.</p>
                <Link to="/shop" onClick={() => setIsOpen(false)} className="btn-primary mt-2">
                  Start shopping
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-4 py-3">
                  {remaining > 0 ? (
                    <p className="text-xs text-muted">
                      Add <span className="font-semibold text-ink">{formatPrice(remaining, settings.currency)}</span> more for free delivery
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-success">You qualify for free delivery</p>
                  )}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-3">
                  <ul className="divide-y divide-line">
                    {items.map((item) => {
                      const p = item.product;
                      if (!p) return null;
                      return (
                        <li key={p._id} className="flex gap-3 py-3">
                          <Link to={`/product/${p.slug}`} onClick={() => setIsOpen(false)} className="h-20 w-20 shrink-0 rounded-lg border border-line bg-surface p-1.5">
                            <img src={resolveImage(p.images?.[0])} alt={p.name} className="h-full w-full object-contain" />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-medium">{p.name}</p>
                            <p className="mt-0.5 text-sm font-semibold">{formatPrice(p.finalPrice ?? p.price, settings.currency)}</p>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <QuantityInput size="sm" value={item.quantity} max={p.stock || 99} onChange={(q) => updateQuantity(p._id, q)} />
                              <button type="button" onClick={() => removeItem(p._id)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-danger" aria-label={`Remove ${p.name}`}>
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="border-t border-line px-4 py-4">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-display text-lg font-semibold">{formatPrice(subtotal, settings.currency)}</span>
                  </div>
                  <p className="mb-3 text-xs text-muted">Delivery and any discounts are calculated at checkout.</p>
                  <Link to="/checkout" onClick={() => setIsOpen(false)} className="btn-primary w-full">
                    Proceed to checkout
                  </Link>
                  <button type="button" onClick={() => setIsOpen(false)} className="btn-ghost mt-1 w-full">
                    Continue shopping
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
