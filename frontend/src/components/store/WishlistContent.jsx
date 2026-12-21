import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { ProductSkeleton } from '../common/Loaders';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { formatPrice } from '../../utils/format';
import { resolveImage } from '../../utils/images';

export default function WishlistContent() {
  const { products, loading, remove } = useWishlist();
  const { add } = useCart();
  const { settings } = useSettings();

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <ProductSkeleton key={i} />)}
      </div>
    );
  }

  if (!products.length) {
    return <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any product to save it for later." action="/shop" actionLabel="Find something you love" />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {products.map((p) => {
        const inStock = (p.stock || 0) > 0;
        return (
          <div key={p._id} className="group flex flex-col overflow-hidden rounded-card border border-line bg-white">
            <Link to={`/product/${p.slug}`} className="aspect-[4/5] overflow-hidden bg-surface">
              <img src={resolveImage(p.images?.[0])} alt={p.name} className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
            </Link>
            <div className="flex flex-1 flex-col gap-1.5 p-4">
              {p.brand?.name && <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{p.brand.name}</span>}
              <Link to={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium hover:text-primary-dark">{p.name}</Link>
              <p className="text-sm font-semibold">{formatPrice(p.finalPrice ?? p.price, settings.currency)}</p>
              <p className={`text-[11px] font-medium ${inStock ? 'text-success' : 'text-danger'}`}>{inStock ? 'In stock' : 'Out of stock'}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => add(p, 1)} disabled={!inStock} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2 text-xs font-semibold hover:bg-primary-dark hover:text-white disabled:opacity-50">
                  <ShoppingBag className="h-3.5 w-3.5" /> Add to cart
                </button>
                <button type="button" onClick={() => remove(p._id)} className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:border-danger hover:text-danger" aria-label={`Remove ${p.name} from wishlist`}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
