import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { productService } from '../../services/catalogService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice } from '../../utils/format';
import { resolveImage } from '../../utils/images';
import { Spinner } from '../common/Loaders';

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query, 300);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery('');
      setSuggestions([]);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    let ignore = false;
    if (!debounced.trim()) {
      setSuggestions([]);
      return undefined;
    }
    setLoading(true);
    productService
      .suggestions(debounced)
      .then(({ data }) => {
        if (!ignore) setSuggestions(data.data.suggestions);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [debounced]);

  const submit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="relative mx-auto mt-16 w-[92%] max-w-2xl overflow-hidden rounded-2xl bg-white shadow-lift"
          >
            <form onSubmit={submit} className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Search className="h-5 w-5 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search phones, earbuds, chargers, brands…"
                className="flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted"
                aria-label="Search products"
              />
              {loading && <Spinner className="h-4 w-4 text-primary" />}
              <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface" aria-label="Close search">
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {query.trim() && suggestions.length === 0 && !loading && (
                <p className="px-3 py-6 text-center text-sm text-muted">No products found for “{query}”.</p>
              )}
              {suggestions.map((s) => (
                <Link
                  key={s._id}
                  to={`/product/${s.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface"
                >
                  <img src={resolveImage(s.images?.[0])} alt="" className="h-12 w-12 rounded-lg border border-line object-contain p-1" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.name}</span>
                    <span className="text-xs text-muted">{formatPrice(s.finalPrice)}</span>
                  </span>
                </Link>
              ))}
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
                    onClose();
                  }}
                  className="mt-1 flex w-full items-center justify-between rounded-xl bg-surface px-3 py-3 text-sm font-semibold hover:bg-primary-light"
                >
                  View all results for “{query.trim()}”
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {!query.trim() && (
                <div className="px-3 py-5 text-center text-sm text-muted">
                  Start typing to search the catalogue.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
