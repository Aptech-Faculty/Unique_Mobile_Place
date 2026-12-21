import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import Modal from '../common/Modal';
import PriceTag from '../common/PriceTag';
import RatingStars from '../common/RatingStars';
import QuantityInput from '../common/QuantityInput';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { resolveImage } from '../../utils/images';

export default function QuickViewModal({ product, open, onClose }) {
  const { add } = useCart();
  const { settings } = useSettings();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (open) setQty(1);
  }, [open]);

  if (!product) return null;
  const inStock = product.stock > 0;

  const handleAdd = async () => {
    setAdding(true);
    const ok = await add(product, qty);
    setAdding(false);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Quick view" size="lg">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl bg-surface">
          <img src={resolveImage(product.images?.[0])} alt={product.name} className="h-full w-full object-contain p-4" />
        </div>
        <div className="flex flex-col">
          {product.brand?.name && <p className="text-xs font-semibold uppercase tracking-wider text-muted">{product.brand.name}</p>}
          <h3 className="mt-1 font-display text-xl font-semibold leading-snug">{product.name}</h3>
          {product.ratings?.count > 0 && (
            <div className="mt-2">
              <RatingStars value={product.ratings.average} count={product.ratings.count} />
            </div>
          )}
          <div className="mt-3">
            <PriceTag price={product.price} discountPrice={product.discountPrice} currency={settings.currency} size="lg" />
          </div>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{product.description}</p>
          <p className={`mt-3 text-xs font-semibold ${inStock ? 'text-success' : 'text-danger'}`}>
            {inStock ? `In stock (${product.stock} available)` : 'Out of stock'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <QuantityInput value={qty} onChange={setQty} max={product.stock} disabled={!inStock} />
            <button type="button" onClick={handleAdd} disabled={!inStock || adding} className="btn-primary flex-1">
              <ShoppingBag className="h-4 w-4" /> {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
          <Link to={`/product/${product.slug}`} onClick={onClose} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-primary-dark">
            View full details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
