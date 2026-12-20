"use client";

import { useState } from "react";
import { useCart, type CartLine } from "./cart";
import { ArrowIcon, CartIcon, MinusIcon, PlusIcon } from "./icons";

export function AddToCart({
  product,
  disabled,
  compact,
}: {
  product: Omit<CartLine, "qty">;
  disabled?: boolean;
  compact?: boolean;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);

  if (compact) {
    return (
      <button type="button" className="icon-button" disabled={disabled} onClick={() => add(product, 1)} aria-label={`Add ${product.name} to cart`}>
        <CartIcon />
      </button>
    );
  }

  return (
    <div className="add-to-cart">
      <div className="qty-stepper" role="group" aria-label="Quantity">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={disabled}>
          <MinusIcon size={16} />
        </button>
        <input
          aria-label="Quantity"
          inputMode="numeric"
          value={qty}
          onChange={(e) => setQty(Math.max(1, Math.min(500, Number(e.target.value.replace(/\D/g, "")) || 1)))}
          disabled={disabled}
        />
        <button type="button" onClick={() => setQty((q) => Math.min(500, q + 1))} aria-label="Increase quantity" disabled={disabled}>
          <PlusIcon size={16} />
        </button>
      </div>
      <button type="button" className="button button-primary" disabled={disabled} onClick={() => add(product, qty)}>
        Add to cart <ArrowIcon />
      </button>
    </div>
  );
}
