import "server-only";
import crypto from "node:crypto";
import { sessionSecret } from "./auth";
import { db, transaction } from "./db";
import { getSettings } from "./data";
import { formatNaira } from "./format";
import { escape, mailLayout, rowsTable, sendMail } from "./mail";
import { absoluteUrl } from "./site";
import { holdOrderStock, releaseOrderStock, releaseStaleStock, StockError, takeStock } from "./stock";
import type { EnquiryInput, OrderInput } from "./validation";

export const ORDER_STATUSES = {
  pending_payment: "Awaiting payment",
  paid: "Payment confirmed",
  processing: "Processing",
  ready: "Ready for pickup / dispatch",
  shipped: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUSES;

export const ENQUIRY_TYPES: Record<string, string> = {
  quote: "Quote request",
  contact: "Contact message",
  dealer: "Dealer / installer application",
  calculator: "Calculator system request",
  consultation: "Consultation request",
};

export const ENQUIRY_STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;

function salesRecipients(settings: Record<string, string>) {
  return [process.env.SALES_EMAIL, settings.sales_email, settings.email]
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => v.split(","))
    .map((v) => v.trim())
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
}

/* ------------------------------------------------------------- enquiries */

export async function createEnquiry(input: EnquiryInput, attachment = "") {
  const r = await db()
    .prepare(
      `INSERT INTO enquiries (type, name, phone, email, state, city, customer_type, business_name, product_interest,
        quantity, message, attachment, source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      input.type,
      input.name,
      input.phone,
      input.email,
      input.state,
      input.city,
      input.customerType,
      input.businessName,
      input.productInterest,
      input.quantity,
      input.message,
      attachment,
      input.source,
    );
  const id = Number(r.lastInsertRowid);
  const settings = await getSettings();
  const label = ENQUIRY_TYPES[input.type] ?? "Enquiry";
  const rows: [string, unknown][] = [
    ["Type", label],
    ["Name", input.name],
    ["Phone / WhatsApp", input.phone],
    ["Email", input.email],
    ["Location", [input.city, input.state].filter(Boolean).join(", ")],
    ["Customer type", input.customerType],
    ["Business", input.businessName],
    ["Product / system", input.productInterest],
    ["Quantity", input.quantity],
    ["Message", input.message],
    ["Attachment", attachment ? "Yes, view in admin" : ""],
    ["Page", input.source],
  ];
  await sendMail({
    to: salesRecipients(settings),
    subject: `New ${label.toLowerCase()} from ${input.name}${input.state ? ` (${input.state})` : ""}`,
    html: mailLayout(
      `New ${label.toLowerCase()}`,
      `${rowsTable(rows)}<p style="margin-top:18px"><a href="${absoluteUrl(`/admin/enquiries/${id}`)}" style="background:#2e694d;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open in admin</a></p>`,
      settings.brand_name,
    ),
    replyTo: input.email || undefined,
  });
  if (input.email) {
    await sendMail({
      to: input.email,
      subject: `We've received your ${label.toLowerCase()} | ${settings.brand_name}`,
      html: mailLayout(
        `Thank you, ${input.name.split(" ")[0]}`,
        `<p style="line-height:1.6">We've received your ${escape(label.toLowerCase())}. A member of our sales team will contact you by phone or WhatsApp, usually within one working day.</p>
         ${settings.whatsapp ? `<p style="line-height:1.6">Need us sooner? Chat with us on WhatsApp: <a href="https://wa.me/${settings.whatsapp.replace(/\D/g, "")}">${escape(settings.whatsapp)}</a></p>` : ""}`,
        settings.brand_name,
      ),
    });
  }
  return id;
}

/* ---------------------------------------------------------------- orders */

function newOrderRef() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = Array.from(crypto.randomBytes(5), (b) => alphabet[b % alphabet.length]).join("");
  return `ELH-${ymd}-${rand}`;
}

export class OrderError extends Error {}
export class PriceChangedError extends OrderError {}

interface PricedLine {
  productId: number;
  name: string;
  unitKobo: number;
  qty: number;
}

/**
 * Creates an order. Prices and availability always come from the database,
 * never from the browser, so a customer cannot change what they pay.
 */
export async function createOrder(input: OrderInput) {
  await releaseStaleStock({ force: true });
  return transaction(async () => {
    const conn = db();
    const lines: PricedLine[] = [];
    const merged = new Map<number, number>();
    for (const i of input.items) merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.qty);

    // Always lock products in the same order, so two orders for the same products can't block each other.
    for (const [productId, qty] of [...merged].sort((a, b) => a[0] - b[0])) {
      // FOR UPDATE locks the product row so two people can't buy the last unit at the same time.
      const p = (await conn
        .prepare(
          "SELECT id, name, price_kobo, show_price, stock_status, stock_qty, published FROM products WHERE id = ? FOR UPDATE",
        )
        .get(productId)) as Record<string, unknown> | undefined;
      if (!p || !p.published) throw new OrderError("One of the products in your cart is no longer available.");
      if (!p.show_price || p.price_kobo == null)
        throw new OrderError(`${p.name} is priced on request. Please request a quote for it instead.`);
      if (p.stock_status === "out_of_stock") throw new OrderError(`${p.name} is currently out of stock.`);
      if (p.stock_qty != null && Number(p.stock_qty) < qty)
        throw new OrderError(`Only ${p.stock_qty} × ${p.name} left in stock. Please reduce the quantity.`);
      lines.push({ productId, name: String(p.name), unitKobo: Number(p.price_kobo), qty });
    }

    const subtotal = lines.reduce((s, l) => s + l.unitKobo * l.qty, 0);
    if (input.expectedTotalKobo != null && input.expectedTotalKobo !== subtotal)
      throw new PriceChangedError("Some prices have changed since you added these products. Please check the new total, then place your order again.");
    const ref = newOrderRef();
    const notes = [input.installation ? "Customer would like installation support." : "", input.notes]
      .filter(Boolean)
      .join("\n");
    const r = await conn
      .prepare(
        `INSERT INTO orders (ref, payment_method, customer_name, phone, email, customer_type, state, city, address, notes,
          subtotal_kobo, total_kobo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      )
      .run(
        ref,
        input.paymentMethod,
        input.name,
        input.phone,
        input.email,
        input.customerType,
        input.state,
        input.city,
        input.address,
        notes,
        subtotal,
        subtotal,
      );
    const orderId = Number(r.lastInsertRowid);
    const insertItem = conn.prepare(
      "INSERT INTO order_items (order_id, product_id, name, unit_price_kobo, qty, held_qty) VALUES (?,?,?,?,?,?)",
    );
    for (const l of lines) {
      const held = (await takeStock(l.productId, l.qty)) ? l.qty : 0;
      await insertItem.run(orderId, l.productId, l.name, l.unitKobo, l.qty, held);
    }
    return { id: orderId, ref, subtotal, lines };
  });
}

export interface OrderRecord {
  id: number;
  ref: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string;
  customerName: string;
  phone: string;
  email: string;
  customerType: string;
  state: string;
  city: string;
  address: string;
  notes: string;
  adminNotes: string;
  subtotalKobo: number;
  deliveryKobo: number | null;
  totalKobo: number;
  /** Money actually received so far. */
  amountPaidKobo: number;
  /** What the customer still has to pay. */
  balanceKobo: number;
  createdAt: string;
  updatedAt: string;
  items: { productId: number | null; name: string; unitPriceKobo: number; qty: number; slug?: string }[];
}

export async function getOrder(where: { ref?: string; id?: number }): Promise<OrderRecord | null> {
  const conn = db();
  const r = (await (where.ref
    ? conn.prepare("SELECT * FROM orders WHERE ref = ?").get(where.ref)
    : conn.prepare("SELECT * FROM orders WHERE id = ?").get(where.id ?? -1))) as Record<string, unknown> | undefined;
  if (!r) return null;
  const items = (await conn
    .prepare(
      "SELECT oi.*, p.slug FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE order_id = ? ORDER BY oi.id",
    )
    .all(Number(r.id))) as Record<string, unknown>[];
  return {
    id: Number(r.id),
    ref: String(r.ref),
    status: String(r.status) as OrderStatus,
    paymentMethod: String(r.payment_method),
    paymentStatus: String(r.payment_status),
    paymentReference: String(r.payment_reference),
    customerName: String(r.customer_name),
    phone: String(r.phone),
    email: String(r.email),
    customerType: String(r.customer_type),
    state: String(r.state),
    city: String(r.city),
    address: String(r.address),
    notes: String(r.notes),
    adminNotes: String(r.admin_notes),
    subtotalKobo: Number(r.subtotal_kobo),
    deliveryKobo: r.delivery_kobo == null ? null : Number(r.delivery_kobo),
    totalKobo: Number(r.total_kobo),
    amountPaidKobo: Number(r.amount_paid_kobo),
    balanceKobo: Math.max(0, Number(r.total_kobo) - Number(r.amount_paid_kobo)),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    items: items.map((i) => ({
      productId: i.product_id == null ? null : Number(i.product_id),
      name: String(i.name),
      unitPriceKobo: Number(i.unit_price_kobo),
      qty: Number(i.qty),
      slug: i.slug ? String(i.slug) : undefined,
    })),
  };
}

/** A short token that lets the browser that placed an order view it without logging in. */
export async function orderAccessToken(ref: string) {
  return crypto.createHmac("sha256", await sessionSecret()).update(`order:${ref}`).digest("base64url").slice(0, 22);
}

export async function validOrderToken(ref: string, token: string) {
  const given = Buffer.from(token);
  const expected = Buffer.from(await orderAccessToken(ref));
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/** Compares phone numbers however they were typed: 0803…, 803…, +234 803…, +234 0803… and 00234 803… all match. */
export function phonesMatch(a: string, b: string) {
  const norm = (s: string) => {
    const digits = s.replace(/\D/g, "");
    const local = digits.replace(/^0+/, "").replace(/^234(?=0?\d{10}$)/, "").replace(/^0+/, "");
    return local.length >= 7 ? local : digits;
  };
  return norm(a) !== "" && norm(a) === norm(b);
}

export async function notifyOrderPlaced(order: OrderRecord) {
  const settings = await getSettings();
  const itemsHtml = `<table cellpadding="6" style="border-collapse:collapse;width:100%;font-size:14px">${order.items
    .map(
      (i) =>
        `<tr><td style="border-bottom:1px solid #eee">${i.qty} × ${escape(i.name)}</td><td align="right" style="border-bottom:1px solid #eee">${formatNaira(i.unitPriceKobo * i.qty)}</td></tr>`,
    )
    .join("")}<tr><td><strong>Subtotal</strong></td><td align="right"><strong>${formatNaira(order.subtotalKobo)}</strong></td></tr></table>`;

  await sendMail({
    to: salesRecipients(settings),
    subject: `New order ${order.ref}: ${formatNaira(order.totalKobo)} from ${order.customerName} (${order.state})`,
    html: mailLayout(
      `New order ${order.ref}`,
      `${itemsHtml}<div style="height:14px"></div>${rowsTable([
        ["Customer", order.customerName],
        ["Phone", order.phone],
        ["Email", order.email],
        ["Delivery", `${order.address}, ${order.city}, ${order.state}`],
        ["Payment", order.paymentMethod === "paystack" ? "Paystack (card / bank / USSD)" : "Bank transfer"],
        ["Notes", order.notes],
      ])}<p style="margin-top:18px"><a href="${absoluteUrl(`/admin/orders/${order.id}`)}" style="background:#2e694d;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open order</a></p>`,
      settings.brand_name,
    ),
  });

  if (order.email) {
    const bank =
      order.paymentMethod === "bank_transfer" && settings.bank_account_number
        ? `<p style="line-height:1.6"><strong>Pay by bank transfer</strong><br>${escape(settings.bank_name)}<br>${escape(settings.bank_account_name)}<br>Account number: <strong>${escape(settings.bank_account_number)}</strong><br>Use <strong>${order.ref}</strong> as your payment reference.</p>`
        : "";
    await sendMail({
      to: order.email,
      subject: `Order ${order.ref} received | ${settings.brand_name}`,
      html: mailLayout(
        `Thank you for your order`,
        `<p style="line-height:1.6">Hi ${escape(order.customerName.split(" ")[0])}, we've received order <strong>${order.ref}</strong>. Our team will call you to confirm availability and delivery cost before dispatch.</p>${itemsHtml}${bank}
        <p style="line-height:1.6">${escape(settings.delivery_note)}</p>
        <p><a href="${absoluteUrl(`/orders/${order.ref}?t=${await orderAccessToken(order.ref)}`)}">View your order</a></p>`,
        settings.brand_name,
      ),
    });
  }
}

/* -------------------------------------------------------------- payments */

export interface PaymentRecord {
  id: number;
  reference: string;
  method: string;
  amountKobo: number;
  note: string;
  createdAt: string;
}

/** Money received for an order, newest first. Unfinished card payments are left out. */
export async function getPayments(orderId: number): Promise<PaymentRecord[]> {
  const rows = await db().prepare("SELECT * FROM payments WHERE order_id = ? AND status = 'success' ORDER BY id DESC").all(orderId);
  return rows.map((r) => ({
    id: Number(r.id),
    reference: String(r.reference),
    method: String(r.method),
    amountKobo: Number(r.amount_kobo),
    note: String(r.note),
    createdAt: String(r.created_at),
  }));
}

export function paymentStatusFor(paidKobo: number, totalKobo: number) {
  if (paidKobo <= 0) return "unpaid";
  return paidKobo >= totalKobo ? "paid" : "part_paid";
}

/**
 * Records money received and updates what the customer still owes. Recording the same reference twice
 * changes nothing, because Paystack tells us about each payment through both the customer's browser and the webhook.
 */
export async function recordPayment(orderId: number, p: { reference: string; method: "paystack" | "manual"; amountKobo: number; note?: string }) {
  await transaction(async () => {
    const conn = db();
    const order = await conn.prepare("SELECT * FROM orders WHERE id = ? FOR UPDATE").get(orderId);
    if (!order) return;
    const known = await conn.prepare("SELECT status FROM payments WHERE reference = ?").get(p.reference);
    if (known?.status === "success") return;
    await conn
      .prepare(
        `INSERT INTO payments (order_id, reference, method, status, amount_kobo, note) VALUES (?,?,?,'success',?,?)
         ON CONFLICT (reference) DO UPDATE SET status = 'success', amount_kobo = excluded.amount_kobo, created_at = now()`,
      )
      .run(orderId, p.reference, p.method, p.amountKobo, p.note ?? "");

    const paid = Number(order.amount_paid_kobo) + p.amountKobo;
    const paymentStatus = paymentStatusFor(paid, Number(order.total_kobo));
    const status = order.status === "pending_payment" && paymentStatus === "paid" ? "paid" : String(order.status);
    let adminNotes = String(order.admin_notes);
    let released = Number(order.stock_released);
    if (released && status !== "cancelled") {
      // The items went back on sale while the order was unpaid. Reserve what is left and tell staff if it isn't enough.
      const short = await holdOrderStock(orderId, { partial: true });
      released = 0;
      if (short.length) adminNotes = `${adminNotes}\nStock check needed, payment arrived after the items went back on sale: ${short.join("; ")}`.trim();
    }
    await conn
      .prepare(
        `UPDATE orders SET amount_paid_kobo = ?, payment_status = ?, payment_reference = ?, status = ?, stock_released = ?,
           admin_notes = ?, updated_at = now() WHERE id = ?`,
      )
      .run(paid, paymentStatus, p.reference, status, released, adminNotes, orderId);
  });
}

/** Saves staff changes to an order and keeps its total, payment status and reserved stock in step. */
export async function updateOrderDetails(id: number, input: { status: string; deliveryKobo: number | null; adminNotes: string }) {
  return transaction(async () => {
    const conn = db();
    const order = await conn.prepare("SELECT * FROM orders WHERE id = ? FOR UPDATE").get(id);
    if (!order) return null;
    const before = String(order.status);
    const total = Number(order.subtotal_kobo) + (input.deliveryKobo ?? 0);
    const paymentStatus = paymentStatusFor(Number(order.amount_paid_kobo), total);
    let status = input.status in ORDER_STATUSES ? input.status : before;
    if (status === "pending_payment" && paymentStatus === "paid") status = "paid";

    let released = Number(order.stock_released);
    if (status === "cancelled") {
      if (!released) await releaseOrderStock(id);
      released = 1;
    } else if (released && (before === "cancelled" || status !== "pending_payment")) {
      try {
        await holdOrderStock(id);
      } catch (e) {
        if (e instanceof StockError) throw new OrderError(`${e.message} Update the stock first, then change this order.`);
        throw e;
      }
      released = 0;
    }
    await conn
      .prepare(
        `UPDATE orders SET status = ?, delivery_kobo = ?, total_kobo = ?, payment_status = ?, stock_released = ?, admin_notes = ?,
           updated_at = now() WHERE id = ?`,
      )
      .run(status, input.deliveryKobo, total, paymentStatus, released, input.adminNotes, id);
    return { ref: String(order.ref), status };
  });
}

/* -------------------------------------------------------------- paystack */

export function paystackEnabled() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

/** Starts a card payment for whatever is still owed and returns the Paystack page to send the customer to. */
export async function paystackInitialize(order: OrderRecord) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new OrderError("Online payment is not available right now.");
  if (!order.email) throw new OrderError("Online payment needs an email address. Please contact us to add one to this order.");
  const reference = `${order.ref}-${crypto.randomBytes(3).toString("hex")}`;
  await db()
    .prepare("INSERT INTO payments (order_id, reference, method, amount_kobo) VALUES (?,?,'paystack',?)")
    .run(order.id, reference, order.balanceKobo);
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: order.email,
      amount: order.balanceKobo,
      currency: "NGN",
      reference,
      callback_url: absoluteUrl(`/api/payments/paystack/callback`),
      metadata: { order_ref: order.ref, customer: order.customerName, phone: order.phone },
    }),
  });
  const data = (await res.json()) as { status: boolean; message: string; data?: { authorization_url: string } };
  if (!res.ok || !data.status || !data.data) throw new OrderError(data.message || "Could not start payment.");
  await db().prepare("UPDATE orders SET payment_reference = ?, updated_at = now() WHERE id = ?").run(reference, order.id);
  return data.data.authorization_url;
}

/** Checks a payment directly with Paystack and records the amount that was really received. */
export async function paystackVerify(reference: string): Promise<{ order: OrderRecord; success: boolean } | null> {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !/^[A-Za-z0-9-]{6,80}$/.test(reference)) return null;
  const row = await db().prepare("SELECT order_id FROM payments WHERE reference = ? AND method = 'paystack'").get(reference);
  if (!row) return null;
  const orderId = Number(row.order_id);
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (res.status >= 500) throw new Error(`Paystack verify failed (${res.status})`);
  const data = (await res.json()) as {
    status: boolean;
    data?: { status: string; amount: number; currency: string; reference: string };
  };
  const success = Boolean(data.status && data.data?.status === "success" && data.data.currency === "NGN" && data.data.amount > 0);
  if (success) await recordPayment(orderId, { reference, method: "paystack", amountKobo: data.data!.amount });
  const order = await getOrder({ id: orderId });
  return order ? { order, success } : null;
}

/** Looks for finished card payments we haven't heard about yet, so nobody is asked to pay twice. */
export async function settlePendingPayments(orderId: number) {
  const rows = await db()
    .prepare("SELECT reference FROM payments WHERE order_id = ? AND method = 'paystack' AND status = 'pending' ORDER BY id DESC LIMIT 5")
    .all(orderId);
  for (const r of rows) await paystackVerify(String(r.reference));
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  const expected = crypto.createHmac("sha512", key).update(rawBody).digest("hex");
  return expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
