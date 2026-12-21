import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import PriceTag from '../common/PriceTag';
import RatingStars from '../common/RatingStars';
import QuickViewModal from './QuickViewModal';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useSettings } from '../../context/SettingsContext';
import { resolveImage } from '../../utils/images';
import { discountPercent } from '../../utils/format';

export default function ProductCard({ product, index = 0 }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { settings } = useSettings();
  const [quickView, setQuickView] = useState(false);
  const [adding, setAdding] = useState(false);
  const saved = has(product._id);
  const percent = discountPercent(product.price, product.discountPrice);
  const inStock = product.stock > 0;

  const handleAdd = async () => {
    setAdding(true);
    await add(product, 1);
    setAdding(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.25) }}
      className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-white transition-shadow duration-300 hover:shadow-lift"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <Link to={`/product/${product.slug}`} aria-label={product.name} className="block h-full">
          <img
            src={resolveImage(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {percent > 0 && (
            <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-ink">-{percent}%</span>
          )}
          {!inStock && (
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-white">Out of stock</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggle(product)}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border shadow-sm backdrop-blur transition-all ${
            saved ? 'border-primary bg-primary text-ink' : 'border-line bg-white/90 text-ink hover:border-primary hover:text-primary-dark'
          }`}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={saved}
        >
          <motion.span key={String(saved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>
            <Heart className={`h-4 w-4 ${saved ? 'fill-ink' : ''}`} />
          </motion.span>
        </button>

        <button
          type="button"
          onClick={() => setQuickView(true)}
          className="absolute inset-x-3 bottom-3 hidden translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white/95 py-2 text-xs font-semibold text-ink opacity-0 shadow-soft backdrop-blur transition-all duration-300 hover:bg-ink hover:text-white group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
        >
          <Eye className="h-3.5 w-3.5" /> Quick view
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {product.brand?.name && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{product.brand.name}</span>
        )}
        <Link to={`/product/${product.slug}`} className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-ink hover:text-primary-dark">
          {product.name}
        </Link>
        {product.ratings?.count > 0 && <RatingStars value={product.ratings.average} count={product.ratings.count} size="h-3.5 w-3.5" />}
        <PriceTag price={product.price} discountPrice={product.discountPrice} currency={settings.currency} />
        <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium">
          <span className={`h-1.5 w-1.5 rounded-full ${inStock ? 'bg-success' : 'bg-danger'}`} />
          <span className={inStock ? 'text-success' : 'text-danger'}>{inStock ? 'In stock' : 'Out of stock'}</span>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!inStock || adding}
          className="mt-auto flex items-center justify-center gap-2 rounded-full border border-line py-2.5 text-xs font-semibold transition-all hover:border-primary hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" />
          {adding ? 'Adding…' : 'Add to cart'}
        </button>
      </div>

      <QuickViewModal product={product} open={quickView} onClose={() => setQuickView(false)} />
    </motion.div>
  );
}
