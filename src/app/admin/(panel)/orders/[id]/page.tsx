import crypto from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Field, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getOrder, getPayments, ORDER_STATUSES } from "@/lib/commerce";
import { formatDate, formatNaira } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/site";
import { recordPaymentAction, updateOrder } from "../../../actions";

export const metadata = { title: "Order" };

const PAYMENT_LABELS: Record<string, string> = { paid: "Paid", part_paid: "Part paid", unpaid: "Unpaid" };

export default async function AdminOrder({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const o = await getOrder({ id: Number(id) });
  if (!o) notFound();
  const payments = await getPayments(o.id);
  const overpaid = o.amountPaidKobo - o.totalKobo;
  const wa = whatsappLink(
    o.phone,
    `Hello ${o.customerName.split(" ")[0]}, this is Elhai Enterprise about your order ${o.ref} (${o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}).`,
  );
  return (
    <>
      <PageHead
        title={`Order ${o.ref}`}
        sub={`Placed ${formatDate(o.createdAt, { dateStyle: "medium", timeStyle: "short" })}`}
        actions={<Link href="/admin/orders" className="a-btn">← All orders</Link>}
      />
      <Flash sp={sp} />
      <div className="a-grid-2">
        <section className="a-card">
          <h2>Items</h2>
          <table className="a-table">
            <tbody>
              {o.items.map((i, idx) => (
                <tr key={idx}>
                  <td>
                    {i.qty} × {i.name}
                  </td>
                  <td>{formatNaira(i.unitPriceKobo)} each</td>
                  <td>
                    <b>{formatNaira(i.unitPriceKobo * i.qty)}</b>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={2}>Subtotal</td>
                <td>{formatNaira(o.subtotalKobo)}</td>
              </tr>
              <tr>
                <td colSpan={2}>Delivery</td>
                <td>{o.deliveryKobo != null ? formatNaira(o.deliveryKobo) : "Not set"}</td>
              </tr>
              <tr>
                <td colSpan={2}>
                  <b>Total</b>
                </td>
                <td>
                  <b>{formatNaira(o.totalKobo)}</b>
                </td>
              </tr>
            </tbody>
          </table>
          <h2>Payment</h2>
          <p>
            <Pill value={o.paymentStatus} label={PAYMENT_LABELS[o.paymentStatus]} />{" "}
            {o.paymentMethod === "paystack" ? "Paystack" : "Bank transfer"}
          </p>
          {o.status === "cancelled" && o.amountPaidKobo > 0 && (
            <div className="a-flash a-flash-warn">This order is cancelled, but {formatNaira(o.amountPaidKobo)} was received. Refund it or reopen the order.</div>
          )}
          {o.status !== "cancelled" && o.amountPaidKobo > 0 && overpaid > 0 && (
            <div className="a-flash a-flash-warn">The customer has paid {formatNaira(overpaid)} more than the total.</div>
          )}
          <table className="a-table">
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.method === "paystack" ? "Paystack" : "Recorded by staff"}
                    <small>{p.method === "paystack" ? p.reference : p.note}</small>
                  </td>
                  <td>{formatDate(p.createdAt)}</td>
                  <td>{formatNaira(p.amountKobo)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={2}>Received</td>
                <td>{formatNaira(o.amountPaidKobo)}</td>
              </tr>
              <tr>
                <td colSpan={2}>
                  <b>Balance due</b>
                </td>
                <td>
                  <b>{formatNaira(o.balanceKobo)}</b>
                </td>
              </tr>
            </tbody>
          </table>
          {o.balanceKobo > 0 && (
            <form action={recordPaymentAction} className="a-inline">
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="form_id" value={crypto.randomUUID()} />
              <input key={o.balanceKobo} name="amount" inputMode="decimal" required defaultValue={o.balanceKobo / 100} aria-label="Amount received in naira" />
              <input name="reference" placeholder="Transfer reference / note" />
              <button className="a-btn" data-confirm="Record this payment? Only do this after the money is in the company account.">
                Record payment
              </button>
            </form>
          )}
        </section>
        <section className="a-card">
          <h2>Customer</h2>
          <dl className="a-dl">
            <dt>Name</dt>
            <dd>{o.customerName}</dd>
            <dt>Phone</dt>
            <dd>
              <a href={telLink(o.phone)}>{o.phone}</a> · <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </dd>
            <dt>Email</dt>
            <dd>{o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : "—"}</dd>
            <dt>Type</dt>
            <dd>{o.customerType || "—"}</dd>
            <dt>Deliver to</dt>
            <dd>
              {o.address}, {o.city}, {o.state}
            </dd>
            <dt>Notes</dt>
            <dd className="a-pre">{o.notes || "—"}</dd>
          </dl>
        </section>
      </div>
      <form key={o.updatedAt} action={updateOrder} className="a-card a-form">
        <input type="hidden" name="id" value={o.id} />
        <h2>Update order</h2>
        <div className="a-fields">
          <Field label="Status">
            <select name="status" defaultValue={o.status}>
              {Object.entries(ORDER_STATUSES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Delivery charge (₦)" hint="Added to the order total">
            <input name="delivery" inputMode="decimal" defaultValue={o.deliveryKobo != null ? o.deliveryKobo / 100 : ""} />
          </Field>
          <Field label="Internal notes" hint="Only visible to staff" wide>
            <textarea name="admin_notes" rows={3} defaultValue={o.adminNotes} />
          </Field>
        </div>
        <button className="a-btn a-btn-primary">Save changes</button>
      </form>
    </>
  );
}
