import "server-only";
import { db, transaction } from "./db";

/**
 * Stock reservations. Placing an order takes units off sale and remembers how many on each order line
 * (order_items.held_qty), so exactly that number goes back if the order is cancelled or stays unpaid.
 * Products without a stock count are never changed. Products are always locked in id order to avoid deadlocks.
 */
export class StockError extends Error {}

/** Takes units off sale. Returns false if the product has no stock count or too few units. */
export async function takeStock(productId: number, qty: number) {
  const r = await db()
    .prepare(
      `UPDATE products SET stock_qty = stock_qty - ?,
         stock_status = CASE WHEN stock_qty - ? <= 0 THEN 'out_of_stock' WHEN stock_qty - ? <= 3 THEN 'low_stock' ELSE stock_status END,
         updated_at = now()
       WHERE id = ? AND stock_qty >= ?`,
    )
    .run(qty, qty, qty, productId, qty);
  return r.changes > 0;
}

/**
 * Reserves an order's items again after they were released. Throws StockError when there isn't enough,
 * or with `partial` reserves what is left and returns a note for each short item.
 */
export async function holdOrderStock(orderId: number, opts: { partial?: boolean } = {}) {
  const items = await db()
    .prepare("SELECT id, product_id, name, qty FROM order_items WHERE order_id = ? AND held_qty = 0 AND product_id IS NOT NULL ORDER BY product_id, id")
    .all(orderId);
  const short: string[] = [];
  for (const it of items) {
    const p = await db().prepare("SELECT stock_qty FROM products WHERE id = ? FOR UPDATE").get(Number(it.product_id));
    if (!p || p.stock_qty == null) continue;
    const want = Number(it.qty);
    const left = Number(p.stock_qty);
    if (left < want) {
      const message = `Only ${left} of ${want} × ${it.name} left in stock.`;
      if (!opts.partial) throw new StockError(message);
      short.push(message);
    }
    const take = Math.min(left, want);
    if (take > 0 && (await takeStock(Number(it.product_id), take)))
      await db().prepare("UPDATE order_items SET held_qty = ? WHERE id = ?").run(take, Number(it.id));
  }
  return short;
}

/** Puts an order's reserved units back on sale. */
export async function releaseOrderStock(orderId: number) {
  const items = await db()
    .prepare("SELECT id, product_id, held_qty FROM order_items WHERE order_id = ? AND held_qty > 0 ORDER BY product_id, id")
    .all(orderId);
  for (const it of items) {
    const qty = Number(it.held_qty);
    // Only undo the status that selling out set. A product staff marked "out of stock" by hand stays that way.
    await db()
      .prepare(
        `UPDATE products SET stock_qty = stock_qty + ?,
           stock_status = CASE
             WHEN stock_status = 'out_of_stock' AND stock_qty > 0 THEN stock_status
             WHEN stock_status IN ('out_of_stock', 'low_stock') THEN CASE WHEN stock_qty + ? > 3 THEN 'in_stock' ELSE 'low_stock' END
             ELSE stock_status END,
           updated_at = now()
         WHERE id = ? AND stock_qty IS NOT NULL`,
      )
      .run(qty, qty, Number(it.product_id));
    await db().prepare("UPDATE order_items SET held_qty = 0 WHERE id = ?").run(Number(it.id));
  }
}

const SWEEP_EVERY_MS = 10 * 60_000;
let lastSweep = 0;

/**
 * Puts items back on sale when an order has had no payment or staff change for the number of days in
 * Site settings (0 = never). The order itself stays open, and paying for it later reserves the items again.
 */
export async function releaseStaleStock(opts: { force?: boolean } = {}) {
  if (!opts.force && Date.now() - lastSweep < SWEEP_EVERY_MS) return;
  lastSweep = Date.now();
  const setting = await db().prepare("SELECT value FROM settings WHERE key = 'stock_hold_days'").get();
  const days = setting ? Number(setting.value) : DEFAULT_HOLD_DAYS;
  if (!Number.isFinite(days) || days <= 0) return;
  const stale = `status = 'pending_payment' AND amount_paid_kobo = 0 AND stock_released = 0
    AND updated_at < now() - (?::int * interval '1 day')`;
  const orders = await db()
    .prepare(`SELECT id FROM orders o WHERE ${stale} AND EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.id AND i.held_qty > 0) ORDER BY id LIMIT 50`)
    .all(Math.ceil(days));
  for (const o of orders) {
    await transaction(async () => {
      const id = Number(o.id);
      // Check again under a lock, in case the customer paid a moment ago.
      const still = await db().prepare(`SELECT id FROM orders WHERE id = ? AND ${stale} FOR UPDATE`).get(id, Math.ceil(days));
      if (!still) return;
      await releaseOrderStock(id);
      await db().prepare("UPDATE orders SET stock_released = 1 WHERE id = ?").run(id);
    });
  }
}

export const DEFAULT_HOLD_DAYS = 3;
