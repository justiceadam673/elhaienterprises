"use client";

import Link from "next/link";
import { useEffect } from "react";
import { formatNaira } from "@/lib/format";
import { useCart } from "./cart";
import { ArrowIcon, CheckIcon, CloseIcon } from "./icons";

export function CartToast() {
  const { lastAdded, dismissAdded, count, subtotalKobo } = useCart();
  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissAdded, 6000);
    return () => clearTimeout(t);
  }, [lastAdded, dismissAdded]);
  if (!lastAdded) return null;
  return (
    <div className="cart-toast" role="status" aria-live="polite">
      <div className="cart-toast-head">
        <span className="cart-toast-check"><CheckIcon size={16} /></span>
        <strong>Added to cart</strong>
        <button type="button" onClick={dismissAdded} aria-label="Close"><CloseIcon size={16} /></button>
      </div>
      <p>{lastAdded.qty} × {lastAdded.name}</p>
      <div className="cart-toast-foot">
        <span>{count} item{count === 1 ? "" : "s"} · {formatNaira(subtotalKobo)}</span>
        <Link href="/cart" className="button button-primary button-small" onClick={dismissAdded}>
          View cart <ArrowIcon />
        </Link>
      </div>
    </div>
  );
}
