import Link from "next/link";
import { Empty, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/commerce";
import { db } from "@/lib/db";
import { formatDate, formatNaira } from "@/lib/format";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  await requireUser();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const payment = typeof sp.payment === "string" ? sp.payment : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const where: string[] = [];
  const args: string[] = [];
  if (status in ORDER_STATUSES) {
    where.push("status = ?");
    args.push(status);
  }
  if (payment === "paid" || payment === "unpaid") {
    where.push(payment === "paid" ? "payment_status = 'paid'" : "payment_status != 'paid' AND status != 'cancelled'");
  }
  if (q) {
    where.push("(ref ILIKE ? OR customer_name ILIKE ? OR phone ILIKE ? OR email ILIKE ?)");
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  const orders = await db()
    .prepare(`SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 300`)
    .all(...args) as Record<string, unknown>[];
  return (
    <>
      <PageHead title="Orders" sub="Call each new customer to confirm stock and delivery cost, then update the status here." />
      <Flash sp={sp} />
      <form className="a-filters">
        <input name="q" defaultValue={q} placeholder="Order no., name, phone or email" />
        <select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          {Object.entries(ORDER_STATUSES).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="payment" defaultValue={payment}>
          <option value="">Any payment</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <button className="a-btn">Filter</button>
      </form>
      {orders.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={String(o.id)}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`}>{String(o.ref)}</Link>
                  </td>
                  <td>
                    {String(o.customer_name)}
                    <small>
                      {String(o.phone)} · {String(o.state)}
                    </small>
                  </td>
                  <td>{formatNaira(Number(o.total_kobo))}</td>
                  <td>
                    <Pill value={String(o.payment_status)} label={o.payment_status === "paid" ? "Paid" : o.payment_status === "part_paid" ? `${formatNaira(Number(o.total_kobo) - Number(o.amount_paid_kobo))} due` : o.payment_method === "paystack" ? "Card, unpaid" : "Transfer, unpaid"} />
                  </td>
                  <td>
                    <Pill value={String(o.status)} label={ORDER_STATUSES[String(o.status) as keyof typeof ORDER_STATUSES]} />
                  </td>
                  <td>{formatDate(String(o.created_at), { dateStyle: "medium", timeStyle: "short" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>No orders match.</Empty>
      )}
    </>
  );
}
