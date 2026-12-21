import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { wishlistService } from '../services/shopService';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    if (!user) {
      setProducts([]);
      return undefined;
    }
    setLoading(true);
    wishlistService
      .get()
      .then(({ data }) => {
        if (!ignore) setProducts(data.data.wishlist.products || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [user]);

  const has = useCallback((productId) => products.some((p) => String(p._id) === String(productId)), [products]);

  const toggle = useCallback(
    async (product) => {
      if (!user) {
        toast.info('Please log in to use your wishlist');
        navigate('/login');
        return;
      }
      const inList = products.some((p) => String(p._id) === String(product._id));
      try {
        if (inList) {
          const { data } = await wishlistService.remove(product._id);
          setProducts(data.data.wishlist.products || []);
          toast.success('Removed from wishlist');
        } else {
          const { data } = await wishlistService.add(product._id);
          setProducts(data.data.wishlist.products || []);
          toast.success('Saved to wishlist');
        }
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not update wishlist');
      }
    },
    [user, products, toast, navigate]
  );

  const remove = useCallback(
    async (productId) => {
      if (!user) return;
      try {
        const { data } = await wishlistService.remove(productId);
        setProducts(data.data.wishlist.products || []);
        toast.success('Removed from wishlist');
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not update wishlist');
      }
    },
    [user, toast]
  );

  const value = useMemo(() => ({ products, loading, has, toggle, remove, count: products.length }), [products, loading, has, toggle, remove]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
