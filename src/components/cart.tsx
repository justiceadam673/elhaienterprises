"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { formatNaira } from "@/lib/format";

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

interface Fresh {
  id: number;
  name: string;
  priceKobo: number | null;
  stockStatus: string;
  stockQty: number | null;
}

/** Compares cart lines with the shop's current prices and stock. */
function compareCart(lines: CartLine[], products: Fresh[]) {
  const map = new Map(products.map((p) => [p.id, p]));
  const notices: string[] = [];
  const next = lines.flatMap((l) => {
    const p = map.get(l.productId);
    if (!p || p.priceKobo == null || p.stockStatus === "out_of_stock") {
      notices.push(`${l.name} is no longer available online and was removed. Request a quote for it instead.`);
      return [];
    }
    let qty = l.qty;
    if (p.stockQty != null && qty > p.stockQty) {
      qty = Math.max(1, p.stockQty);
      notices.push(`Only ${p.stockQty} × ${p.name} available. Quantity updated.`);
    }
    if (p.priceKobo !== l.priceKobo) notices.push(`The price of ${p.name} changed from ${formatNaira(l.priceKobo)} to ${formatNaira(p.priceKobo)}.`);
    return [{ ...l, name: p.name, priceKobo: p.priceKobo, qty }];
  });
  return { notices, next };
}

/** Brings the cart up to date when the page opens, and again whenever `refresh` is called. Says what changed. */
export function useFreshCart() {
  const { lines, ready, replace } = useCart();
  const [notices, setNotices] = useState<string[]>([]);

  async function refresh() {
    if (!lines.length) return;
    try {
      const res = await fetch(`/api/products?ids=${lines.map((l) => l.productId).join(",")}`, { cache: "no-store" });
      if (!res.ok) return;
      const { products } = (await res.json()) as { products: Fresh[] };
      const result = compareCart(lines, products);
      if (result.notices.length) {
        setNotices(result.notices);
        replace(result.next);
      }
    } catch {
      /* offline: the server still checks prices when the order is placed */
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the fetch, not during the effect
    if (ready) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh once per page load
  }, [ready]);

  return { notices, refresh };
}

export function CartNotices({ notices }: { notices: string[] }) {
  if (!notices.length) return null;
  return (
    <div className="notice notice-warn" role="status">
      {notices.map((n) => (
        <p key={n}>{n}</p>
      ))}
    </div>
  );
}
