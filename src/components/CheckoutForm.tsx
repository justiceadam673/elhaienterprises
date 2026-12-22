"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatNaira } from "@/lib/format";
import { CUSTOMER_TYPES, NIGERIAN_STATES } from "@/lib/nigeria";
import { CartNotices, useCart, useFreshCart } from "./cart";
import { trackEvent } from "./ConsentAndAnalytics";
import { ArrowIcon, ShieldIcon } from "./icons";

export function CheckoutForm({ paystack, deliveryNote, hasBank }: { paystack: boolean; deliveryNote: string; hasBank: boolean }) {
  const { lines, ready, subtotalKobo, clear } = useCart();
  const { notices, refresh } = useFreshCart();
  const router = useRouter();
  const [method, setMethod] = useState<"bank_transfer" | "paystack">(paystack ? "paystack" : "bank_transfer");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  if (!ready) return <div className="cart-loading" aria-busy="true" />;
  if (!lines.length) {
    return (
      <div className="empty-state">
        <CartNotices notices={notices} />
        <h2>Your cart is empty.</h2>
        <Link href="/products" className="button button-primary">
          Shop products <ArrowIcon />
        </Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
      name: fd.get("name"),
      phone: fd.get("phone"),
      email: fd.get("email") || "",
      customerType: fd.get("customerType") || "",
      state: fd.get("state"),
      city: fd.get("city"),
      address: fd.get("address"),
      notes: fd.get("notes") || "",
      installation: fd.get("installation") === "on",
      paymentMethod: method,
      expectedTotalKobo: subtotalKobo,
      website: fd.get("website") || "",
    };
    setStatus("sending");
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "We couldn't place your order. Please try again.");
        setFields(json.fields || {});
        if (res.status === 409) await refresh();
        setStatus("idle");
        return;
      }
      trackEvent("purchase", { transaction_id: json.ref, value: json.total / 100, currency: "NGN" });
      clear();
      if (/^https?:\/\//.test(json.redirect)) window.location.assign(json.redirect);
      else router.push(json.redirect);
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
      setStatus("idle");
    }
  }

  const err = (k: string) => (fields[k] ? <span className="field-error">{fields[k]}</span> : null);

  return (
    <form className="checkout-layout" onSubmit={onSubmit}>
      <div className="checkout-main">
        <fieldset className="checkout-card">
          <legend>
            <span>1</span> Your details
          </legend>
          <div className="form-fields">
            <label>
              Full name <span>*</span>
              <input name="name" autoComplete="name" required minLength={2} />
              {err("name")}
            </label>
            <label>
              Phone / WhatsApp <span>*</span>
              <input name="phone" type="tel" autoComplete="tel" required placeholder="+234" />
              {err("phone")}
            </label>
            <label>
              Email {method === "paystack" ? <span>*</span> : <small>(for your receipt)</small>}
              <input name="email" type="email" autoComplete="email" required={method === "paystack"} />
              {err("email")}
            </label>
            <label>
              I am a… <small>(optional)</small>
              <select name="customerType" defaultValue="">
                <option value="">Choose one</option>
                {CUSTOMER_TYPES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset className="checkout-card">
          <legend>
            <span>2</span> Delivery
          </legend>
          <div className="form-fields">
            <label>
              State <span>*</span>
              <select name="state" required defaultValue="">
                <option value="" disabled>
                  Choose your state
                </option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {err("state")}
            </label>
            <label>
              City / town <span>*</span>
              <input name="city" autoComplete="address-level2" required />
              {err("city")}
            </label>
            <label className="field-wide">
              Delivery address <span>*</span>
              <textarea name="address" autoComplete="street-address" rows={2} required placeholder="Street, landmark, building" />
              {err("address")}
            </label>
            <label className="field-wide">
              Order notes <small>(optional)</small>
              <textarea name="notes" rows={2} placeholder="Delivery timing, site access, anything we should know" />
            </label>
            <label className="field-wide filter-check">
              <input type="checkbox" name="installation" /> I&apos;d like installation support from an authorised installer
            </label>
          </div>
          <p className="summary-note">{deliveryNote}</p>
        </fieldset>

        <fieldset className="checkout-card">
          <legend>
            <span>3</span> Payment
          </legend>
          <div className="pay-options">
            {paystack && (
              <label className={`pay-option${method === "paystack" ? " is-active" : ""}`}>
                <input type="radio" name="pm" checked={method === "paystack"} onChange={() => setMethod("paystack")} />
                <span>
                  <strong>Pay online with Paystack</strong>
                  <small>Card, bank transfer or USSD. Secure checkout, instant confirmation.</small>
                </span>
              </label>
            )}
            <label className={`pay-option${method === "bank_transfer" ? " is-active" : ""}`}>
              <input type="radio" name="pm" checked={method === "bank_transfer"} onChange={() => setMethod("bank_transfer")} />
              <span>
                <strong>Bank transfer</strong>
                <small>
                  {hasBank
                    ? "Our account details appear after you place the order. Use your order number as the reference."
                    : "Our team will call you to confirm the order and share payment details."}
                </small>
              </span>
            </label>
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        </fieldset>
      </div>

      <aside className="order-summary">
        <h2>Your order</h2>
        <ul className="summary-lines">
          {lines.map((l) => (
            <li key={l.productId}>
              <span>
                {l.qty} × {l.name}
              </span>
              <b>{formatNaira(l.priceKobo * l.qty)}</b>
            </li>
          ))}
        </ul>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatNaira(subtotalKobo)}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>To be confirmed</dd>
          </div>
          <div className="order-total">
            <dt>Total</dt>
            <dd>{formatNaira(subtotalKobo)}</dd>
          </div>
        </dl>
        <CartNotices notices={notices} />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button button-primary button-block" disabled={status === "sending"}>
          {status === "sending" ? "Placing order…" : method === "paystack" ? "Place order & pay" : "Place order"} <ArrowIcon />
        </button>
        <p className="summary-note">
          <ShieldIcon size={16} /> Prices are confirmed on our server. By placing an order you agree to our{" "}
          <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.
        </p>
      </aside>
    </form>
  );
}
