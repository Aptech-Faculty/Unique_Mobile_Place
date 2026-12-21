import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { cartService } from '../services/shopService';

const CartContext = createContext(null);
const GUEST_KEY = 'ump_guest_cart';

function readGuest() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuest(items) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(items));
}

function totalsFor(items) {
  return {
    subtotal: items.reduce((sum, i) => sum + Number(i.product?.finalPrice ?? i.product?.price ?? 0) * i.quantity, 0),
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const applyServerCart = useCallback((cart) => {
    setItems(cart.items || []);
    setSubtotal(cart.subtotal || 0);
    setItemCount(cart.itemCount || 0);
  }, []);

  const applyLocalCart = useCallback((guestItems) => {
    setItems(guestItems);
    const t = totalsFor(guestItems);
    setSubtotal(t.subtotal);
    setItemCount(t.itemCount);
  }, []);

  useEffect(() => {
    let ignore = false;
    async function sync() {
      setLoading(true);
      if (user) {
        const guest = readGuest();
        try {
          let res;
          if (guest.length > 0) {
            res = await cartService.merge(
              guest.map((i) => ({ product: i.product?._id, quantity: i.quantity })).filter((i) => i.product)
            );
            localStorage.removeItem(GUEST_KEY);
          } else {
            res = await cartService.get();
          }
          if (!ignore) applyServerCart(res.data.data.cart);
        } catch {
          if (!ignore) applyLocalCart([]);
        }
      } else {
        if (!ignore) applyLocalCart(readGuest());
      }
      if (!ignore) setLoading(false);
    }
    sync();
    return () => {
      ignore = true;
    };
  }, [user?._id, applyServerCart, applyLocalCart]);

  const add = useCallback(
    async (product, quantity = 1) => {
      const stock = Number(product.stock ?? 0);
      if (stock < 1) {
        toast.error('This product is out of stock');
        return false;
      }
      if (user) {
        try {
          const { data } = await cartService.add(product._id, quantity);
          applyServerCart(data.data.cart);
          toast.success('Added to cart');
          setIsOpen(true);
          return true;
        } catch (err) {
          toast.error(err.friendlyMessage || 'Could not add to cart');
          return false;
        }
      }
      const guest = readGuest();
      const existing = guest.find((i) => String(i.product?._id) === String(product._id));
      const nextQty = (existing?.quantity || 0) + quantity;
      if (nextQty > stock) {
        toast.error(`Only ${stock} unit(s) available`);
        return false;
      }
      const snapshot = {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        images: product.images,
        price: product.price,
        discountPrice: product.discountPrice,
        finalPrice: product.finalPrice ?? product.discountPrice ?? product.price,
        stock,
        brand: product.brand,
      };
      const next = existing
        ? guest.map((i) => (String(i.product?._id) === String(product._id) ? { ...i, quantity: nextQty } : i))
        : [...guest, { product: snapshot, quantity }];
      writeGuest(next);
      applyLocalCart(next);
      toast.success('Added to cart');
      setIsOpen(true);
      return true;
    },
    [user, toast, applyServerCart, applyLocalCart]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity < 1) return;
      if (user) {
        try {
          const { data } = await cartService.update(productId, quantity);
          applyServerCart(data.data.cart);
        } catch (err) {
          toast.error(err.friendlyMessage || 'Could not update cart');
        }
        return;
      }
      const guest = readGuest();
      const item = guest.find((i) => String(i.product?._id) === String(productId));
      if (item && quantity > Number(item.product?.stock ?? 0)) {
        toast.error(`Only ${item.product.stock} unit(s) available`);
        return;
      }
      const next = guest.map((i) => (String(i.product?._id) === String(productId) ? { ...i, quantity } : i));
      writeGuest(next);
      applyLocalCart(next);
    },
    [user, toast, applyServerCart, applyLocalCart]
  );

  const removeItem = useCallback(
    async (productId) => {
      if (user) {
        try {
          const { data } = await cartService.remove(productId);
          applyServerCart(data.data.cart);
        } catch (err) {
          toast.error(err.friendlyMessage || 'Could not remove item');
        }
        return;
      }
      const next = readGuest().filter((i) => String(i.product?._id) !== String(productId));
      writeGuest(next);
      applyLocalCart(next);
    },
    [user, toast, applyServerCart, applyLocalCart]
  );

  const clear = useCallback(async () => {
    if (user) {
      try {
        await cartService.clear();
      } catch {
        // ignore
      }
    } else {
      writeGuest([]);
    }
    applyLocalCart([]);
  }, [user, applyLocalCart]);

  const refresh = useCallback(async () => {
    if (user) {
      try {
        const { data } = await cartService.get();
        applyServerCart(data.data.cart);
      } catch {
        // keep current state
      }
    } else {
      applyLocalCart(readGuest());
    }
  }, [user, applyServerCart, applyLocalCart]);

  const value = useMemo(
    () => ({ items, subtotal, itemCount, loading, isOpen, setIsOpen, add, updateQuantity, removeItem, clear, refresh }),
    [items, subtotal, itemCount, loading, isOpen, add, updateQuantity, removeItem, clear, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
