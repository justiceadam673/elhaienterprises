"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface CartLine {
  productId: number;
  slug: string;
  name: string;
  priceKobo: number;
  qty: number;
  category: string;
  image?: string;
}

interface CartState {
  lines: CartLine[];
  count: number;
  subtotalKobo: number;
  ready: boolean;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (productId: number, qty: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
  lastAdded: CartLine | null;
  dismissAdded: () => void;
}

const KEY = "elhai-cart-v1";
const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartLine | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate once from storage after mount
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* storage unavailable */
    }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        try {
          setLines(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable */
    }
  }, [lines, ready]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((cur) => {
      const found = cur.find((l) => l.productId === line.productId);
      if (found) return cur.map((l) => (l.productId === line.productId ? { ...l, ...line, qty: Math.min(500, l.qty + qty) } : l));
      return [...cur, { ...line, qty }];
    });
    setLastAdded({ ...line, qty });
  }, []);

  const setQty = useCallback((productId: number, qty: number) => {
    setLines((cur) =>
      qty <= 0 ? cur.filter((l) => l.productId !== productId) : cur.map((l) => (l.productId === productId ? { ...l, qty: Math.min(500, qty) } : l)),
    );
  }, []);

  const remove = useCallback((productId: number) => setLines((cur) => cur.filter((l) => l.productId !== productId)), []);
  const clear = useCallback(() => setLines([]), []);
  const replace = useCallback((next: CartLine[]) => setLines(next), []);
  const dismissAdded = useCallback(() => setLastAdded(null), []);

  const value = useMemo<CartState>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotalKobo: lines.reduce((s, l) => s + l.qty * l.priceKobo, 0),
      add,
      setQty,
      remove,
      clear,
      replace,
      lastAdded,
      dismissAdded,
    }),
    [lines, ready, add, setQty, remove, clear, replace, lastAdded, dismissAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
