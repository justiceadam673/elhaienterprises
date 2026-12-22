"use client";

import Link from "next/link";
import { formatNaira } from "@/lib/format";
import { CartNotices, useCart, useFreshCart } from "./cart";
import { ArrowIcon, MinusIcon, PlusIcon, TrashIcon } from "./icons";
import { ProductArt } from "./ProductArt";

export function CartView({ deliveryNote }: { deliveryNote: string }) {
  const { lines, ready, setQty, remove, subtotalKobo } = useCart();
  const { notices } = useFreshCart();

  if (!ready) return <div className="cart-loading" aria-busy="true" />;

  if (!lines.length) {
    return (
      <div className="empty-state">
        <CartNotices notices={notices} />
        <h2>Your cart is empty.</h2>
        <p>Browse inverters, batteries and panels, or let us size a complete system for you.</p>
        <div className="hero-actions">
          <Link href="/products" className="button button-primary">
            Shop products <ArrowIcon />
          </Link>
          <Link href="/tools/solar-calculator" className="button button-quiet">
            Use the calculator
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div>
        <CartNotices notices={notices} />
        <ul className="cart-lines">
          {lines.map((l) => (
            <li key={l.productId}>
              <Link href={`/products/${l.slug}`} className="cart-thumb">
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt="" width={96} height={80} />
                ) : (
                  <ProductArt category={l.category} title={l.name} />
                )}
              </Link>
              <div className="cart-line-info">
                <Link href={`/products/${l.slug}`}>{l.name}</Link>
                <span>{formatNaira(l.priceKobo)} each</span>
              </div>
              <div className="qty-stepper" role="group" aria-label={`Quantity for ${l.name}`}>
                <button type="button" onClick={() => setQty(l.productId, l.qty - 1)} aria-label="Decrease quantity">
                  <MinusIcon size={16} />
                </button>
                <input
                  aria-label="Quantity"
                  inputMode="numeric"
                  value={l.qty}
                  onChange={(e) => setQty(l.productId, Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))}
                />
                <button type="button" onClick={() => setQty(l.productId, l.qty + 1)} aria-label="Increase quantity">
                  <PlusIcon size={16} />
                </button>
              </div>
              <strong className="cart-line-total">{formatNaira(l.priceKobo * l.qty)}</strong>
              <button type="button" className="nav-icon" onClick={() => remove(l.productId)} aria-label={`Remove ${l.name}`}>
                <TrashIcon />
              </button>
            </li>
          ))}
        </ul>
        <Link href="/products" className="text-link">
          Continue shopping <ArrowIcon />
        </Link>
      </div>
      <aside className="order-summary">
        <h2>Order summary</h2>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatNaira(subtotalKobo)}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>Confirmed by our team</dd>
          </div>
          <div className="order-total">
            <dt>Total today</dt>
            <dd>{formatNaira(subtotalKobo)}</dd>
          </div>
        </dl>
        <p className="summary-note">{deliveryNote}</p>
        <Link href="/checkout" className="button button-primary button-block">
          Checkout <ArrowIcon />
        </Link>
        <Link href="/quote?product=Items%20in%20my%20cart" className="text-link">
          Buying in bulk? Request a quote instead
        </Link>
      </aside>
    </div>
  );
}
