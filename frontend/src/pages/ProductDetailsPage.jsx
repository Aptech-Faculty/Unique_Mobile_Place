import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, Check, ChevronRight, Heart, Info, Package, RefreshCcw, ShieldCheck, ShoppingBag, Truck,
} from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import PriceTag from '../components/common/PriceTag';
import RatingStars from '../components/common/RatingStars';
import QuantityInput from '../components/common/QuantityInput';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Loaders';
import ProductGrid from '../components/store/ProductGrid';
import { productService, reviewService } from '../services/catalogService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { resolveImage } from '../utils/images';
import { formatDate } from '../utils/format';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setNotFound(false);
    setData(null);
    setActiveImage(0);
    setQty(1);
    productService
      .bySlug(slug)
      .then(({ data: res }) => {
        if (!ignore) setData(res.data);
      })
      .catch((err) => {
        if (!ignore && err.response?.status === 404) setNotFound(true);
        else if (!ignore) toast.error(err.friendlyMessage || 'Could not load this product');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) return <PageLoader label="Loading product…" />;
  if (notFound || !data) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Product not found" description="This product may have been removed or is no longer available." action="/shop" actionLabel="Browse the shop" />
      </div>
    );
  }

  const { product, reviews, related } = data;
  const inStock = product.stock > 0;
  const saved = has(product._id);
  const images = product.images?.length ? product.images : ['/images/placeholder.svg'];

  const handleAdd = async () => {
    setAdding(true);
    await add(product, qty);
    setAdding(false);
  };

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { label: 'Shop', to: '/shop' },
          ...(product.category ? [{ label: product.category.name, to: `/shop?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 xl:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-surface">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={resolveImage(images[activeImage])}
                alt={product.name}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full w-full object-contain p-6"
              />
            </AnimatePresence>
            {product.discountPrice && (
              <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-ink">Sale</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-surface p-1.5 transition-colors ${
                    idx === activeImage ? 'border-primary ring-1 ring-primary' : 'border-line hover:border-ink/30'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={resolveImage(img)} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {product.brand && (
              <Link to={`/shop?brand=${product.brand.slug}`} className="rounded-full bg-surface px-3 py-1 font-semibold uppercase tracking-wider text-ink/70 hover:text-ink">
                {product.brand.name}
              </Link>
            )}
            {product.category && (
              <Link to={`/shop?category=${product.category.slug}`} className="rounded-full bg-surface px-3 py-1 font-medium text-ink/70 hover:text-ink">
                {product.category.name}
              </Link>
            )}
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">{product.name}</h1>
          {product.ratings?.count > 0 ? (
            <div className="mt-2 flex items-center gap-2">
              <RatingStars value={product.ratings.average} count={product.ratings.count} showValue />
              <span className="text-xs text-muted">· {product.ratings.count} review{product.ratings.count === 1 ? '' : 's'}</span>
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted">No reviews yet</p>
          )}

          <div className="mt-4">
            <PriceTag price={product.price} discountPrice={product.discountPrice} currency={settings.currency} size="lg" />
          </div>

          <p className={`mt-3 inline-flex items-center gap-1.5 text-sm font-semibold ${inStock ? 'text-success' : 'text-danger'}`}>
            <span className={`h-2 w-2 rounded-full ${inStock ? 'bg-success' : 'bg-danger'}`} />
            {inStock ? `In stock · ${product.stock} available` : 'Out of stock'}
          </p>

          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{product.description}</p>

          {product.dataNote && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{product.dataNote}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityInput value={qty} onChange={setQty} max={product.stock} disabled={!inStock} />
            <button type="button" onClick={handleAdd} disabled={!inStock || adding} className="btn-primary min-w-40 flex-1 sm:flex-none">
              <ShoppingBag className="h-4 w-4" /> {adding ? 'Adding…' : 'Add to cart'}
            </button>
            <button
              type="button"
              onClick={() => toggle(product)}
              className={`btn-outline px-5 ${saved ? 'border-primary bg-primary-light text-ink' : ''}`}
              aria-pressed={saved}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-ink' : ''}`} /> {saved ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          <button
            type="button"
            onClick={async () => {
              await add(product, qty);
              navigate('/checkout');
            }}
            disabled={!inStock}
            className="btn-dark mt-3 w-full sm:w-auto"
          >
            Buy it now <ChevronRight className="h-4 w-4" />
          </button>

          <dl className="mt-6 grid gap-2 rounded-card border border-line bg-surface/60 p-4 text-xs text-muted sm:grid-cols-2">
            <div className="flex justify-between gap-2 sm:block">
              <dt className="font-semibold text-ink/60">SKU</dt>
              <dd className="text-ink">{product.sku}</dd>
            </div>
            {product.model && (
              <div className="flex justify-between gap-2 sm:block">
                <dt className="font-semibold text-ink/60">Model</dt>
                <dd className="text-ink">{product.model}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2 sm:block">
              <dt className="font-semibold text-ink/60">Category</dt>
              <dd className="text-ink">{product.category?.name}</dd>
            </div>
            <div className="flex justify-between gap-2 sm:block">
              <dt className="font-semibold text-ink/60">Availability</dt>
              <dd className="text-ink">{inStock ? 'Available' : 'Unavailable'}</dd>
            </div>
          </dl>

          <ul className="mt-5 grid gap-2.5 text-sm text-muted sm:grid-cols-2">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-primary-dark" /> Cash on Delivery available</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary-dark" /> Secure checkout</li>
            <li className="flex items-center gap-2"><Package className="h-4 w-4 text-primary-dark" /> Order tracking included</li>
            <li className="flex items-center gap-2"><RefreshCcw className="h-4 w-4 text-primary-dark" /> Support via contact page</li>
          </ul>
        </div>
      </div>

      {/* Description + specs */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold">Product description</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{product.description}</p>
        </section>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold">Specifications</h2>
          {product.specifications?.length ? (
            <dl className="mt-3 divide-y divide-line text-sm">
              {product.specifications.map((spec, idx) => (
                <div key={`${spec.label}-${idx}`} className="flex justify-between gap-6 py-2.5">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className="text-right font-medium text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-sm text-muted">Specifications will be added by the store soon.</p>
          )}
        </section>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold">Customer reviews</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-3">
            {reviews.length === 0 && (
              <div className="rounded-card border border-dashed border-line p-6 text-sm text-muted">
                No approved reviews yet. Be the first to share your experience.
              </div>
            )}
            {reviews.map((review) => (
              <article key={review._id} className="rounded-card border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-light text-xs font-bold text-primary-dark">
                      {review.user?.fullName?.slice(0, 1) || 'C'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{review.user?.fullName || 'Customer'}</p>
                      <p className="text-[11px] text-muted">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {review.isVerifiedPurchase && (
                      <span className="chip bg-emerald-50 text-emerald-700"><Check className="h-3 w-3" /> Verified purchase</span>
                    )}
                    <RatingStars value={review.rating} />
                  </div>
                </div>
                {review.title && <h3 className="mt-3 text-sm font-semibold">{review.title}</h3>}
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{review.comment}</p>
              </article>
            ))}
          </div>

          <ReviewForm productId={product._id} user={user} />
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-xl font-semibold">You may also like</h2>
          <ProductGrid products={related.slice(0, 4)} />
        </section>
      )}
    </div>
  );
}

function ReviewForm({ productId, user }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (!user) {
    return (
      <div className="h-fit rounded-card border border-line bg-surface/60 p-6 text-sm">
        <div className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4 text-primary-dark" /> Bought this product?</div>
        <p className="mt-2 text-muted">Log in to write a review. Verified-purchase badges are given to customers with an order for this product.</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => navigate('/login')} className="btn-primary py-2.5">Log in</button>
          <button type="button" onClick={() => navigate('/register')} className="btn-outline py-2.5">Register</button>
        </div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      toast.error('Please write a few words about the product');
      return;
    }
    setLoading(true);
    try {
      await reviewService.create(productId, { rating, title, comment });
      toast.success('Thanks! Your review will appear after approval.');
      setDone(true);
      setComment('');
      setTitle('');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="h-fit rounded-card border border-line bg-white p-5">
      <h3 className="font-display text-base font-semibold">Write a review</h3>
      {done && <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Your review was submitted and is awaiting approval.</p>}
      <div className="mt-3">
        <span className="label">Your rating</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className="p-0.5"
            >
              <svg viewBox="0 0 24 24" className={`h-6 w-6 ${n <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`}>
                <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="review-title" className="label">Title <span className="font-normal text-muted">(optional)</span></label>
        <input id="review-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="input" placeholder="Summarise your experience" />
      </div>
      <div className="mt-3">
        <label htmlFor="review-comment" className="label">Review</label>
        <textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={2000} required className="input resize-none" placeholder="What did you like or dislike?" />
      </div>
      <button type="submit" disabled={loading} className="btn-primary mt-4 w-full">
        {loading ? 'Submitting…' : 'Submit review'}
      </button>
      <p className="mt-2 text-[11px] text-muted">Reviews are moderated before they appear publicly.</p>
    </form>
  );
}
