import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'kdpz-cart';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage full or blocked — the cart still works for this visit */
    }
  }, [items]);

  const value = useMemo(() => {
    const add = (product, qty = 1) =>
      setItems((list) => {
        const existing = list.find((i) => i.id === product.id);
        const max = product.stock ?? 99;
        if (existing) {
          return list.map((i) => (i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, max), stock: max } : i));
        }
        return [
          ...list,
          { id: product.id, name: product.name, price: Number(product.price), imageUrl: product.imageUrl, stock: max, qty: Math.min(qty, max) },
        ];
      });
    const setQty = (id, qty) =>
      setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock ?? 99)) } : i)));
    const remove = (id) => setItems((list) => list.filter((i) => i.id !== id));
    const clear = () => setItems([]);
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
    return { items, add, setQty, remove, clear, count, subtotal };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
