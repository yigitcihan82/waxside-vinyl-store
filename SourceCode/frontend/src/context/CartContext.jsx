import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'waxside.cart';
const MAX_PER_RECORD = 20;

/** Cart lives in the browser (localStorage). The server validates stock again at checkout. */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const limitFor = (stock) => Math.max(0, Math.min(MAX_PER_RECORD, stock ?? MAX_PER_RECORD));

  /** Returns the quantity actually in the cart after adding. */
  const add = useCallback(
    (product, qty = 1) => {
      const existing = items.find((i) => i.id === product.id);
      const next = Math.min(limitFor(product.stock), (existing?.quantity || 0) + qty);
      const snapshot = {
        id: product.id,
        artist: product.artist,
        title: product.title,
        genre: product.genre,
        pressing: product.pressing,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
        quantity: next,
      };
      setItems((prev) =>
        prev.some((i) => i.id === product.id)
          ? prev.map((i) => (i.id === product.id ? snapshot : i))
          : [...prev, snapshot],
      );
      return next;
    },
    [items],
  );

  const setQuantity = useCallback((id, qty) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: Math.min(limitFor(i.stock), Math.max(0, qty)) } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const updateStock = useCallback((id, stock) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, stock } : i)));
  }, []);

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    return { items, count, subtotal, add, setQuantity, updateStock, remove, clear };
  }, [items, add, setQuantity, updateStock, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
