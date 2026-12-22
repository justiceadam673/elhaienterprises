import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowIcon, CheckIcon, WhatsAppIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { PayOnline } from "@/components/PayOnline";
import { TrackOrderForm } from "@/components/TrackOrderForm";
import { getOrder, ORDER_STATUSES, paystackEnabled, validOrderToken } from "@/lib/commerce";
import { getSettings } from "@/lib/data";
import { formatDate, formatNaira } from "@/lib/format";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

const FLOW = ["pending_payment", "paid", "processing", "shipped", "delivered"] as const;

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[ref]">) {
  await connection();
  const { ref } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" ? sp.t : "";
  const order = await getOrder({ ref: ref.toUpperCase() });

  if (!order || !token || !(await validOrderToken(order.ref, token))) {
    return (
      <>
        <PageHero title="View your order" intro="For your privacy, confirm the phone number used for this order." crumbs={[{ name: "Order" }]} />
        <section className="section-tight">
          <div className="page-shell narrow">
            <div className="quote-card">
              <TrackOrderForm defaultRef={ref.toUpperCase()} />
            </div>
          </div>
        </section>
      </>
    );
  }

  const settings = await getSettings();
  const isNew = sp.new === "1";
  const paid = order.paymentStatus === "paid";
  const partPaid = order.paymentStatus === "part_paid";
  const canPay = !paid && order.balanceKobo > 0 && order.status !== "cancelled";
  const payOnline = canPay && paystackEnabled() && Boolean(order.email);
  const stepIndex = order.status === "ready" ? 2 : FLOW.indexOf(order.status as (typeof FLOW)[number]);

  return (
    <>
      <PageHero
        eyebrow={isNew ? "ORDER PLACED" : "ORDER"}
        title={isNew ? "Thank you! Your order is in." : `Order ${order.ref}`}
        intro={
          isNew
            ? `We've received order ${order.ref}. Our team will call ${order.phone} to confirm availability and delivery.`
            : `Placed ${formatDate(order.createdAt, { dateStyle: "medium", timeStyle: "short" })}`
        }
        crumbs={[{ name: "Order" }]}
      />
      <section className="section-tight">
        <div className="page-shell order-page">
          <div>
            {sp.paid === "1" && (
              <div className="notice notice-ok">
                <CheckIcon /> Payment received. Thank you!
              </div>
            )}
            {sp.payfail === "1" && !paid && (
              <div className="notice notice-warn">
                Your payment wasn&apos;t completed. You can {payOnline ? "try again or " : ""}pay by bank transfer below, or contact us and we&apos;ll help.
              </div>
            )}

            {order.status === "cancelled" ? (
              <div className="notice notice-warn">This order was cancelled. Contact us if you have questions.</div>
            ) : (
              <ol className="order-track">
                {FLOW.map((s, i) => (
                  <li key={s} className={i <= stepIndex ? "is-done" : undefined}>
                    <span>{i < stepIndex || (i === stepIndex && s !== "pending_payment") ? <CheckIcon size={14} /> : i + 1}</span>
                    {ORDER_STATUSES[s]}
                  </li>
                ))}
              </ol>
            )}

            {partPaid && canPay && (
              <div className="notice notice-warn">
                We&apos;ve received {formatNaira(order.amountPaidKobo)}. There is {formatNaira(order.balanceKobo)} left to pay.
              </div>
            )}

            {payOnline && (
              <div className="bank-box">
                <h2>{partPaid ? "Pay the balance online" : "Pay online"}</h2>
                <PayOnline orderRef={order.ref} token={token} amount={formatNaira(order.balanceKobo)} />
              </div>
            )}

            {canPay && (
              <div className="bank-box">
                <h2>Pay by bank transfer</h2>
                {settings.bank_account_number ? (
                  <dl>
                    <div>
                      <dt>Bank</dt>
                      <dd>{settings.bank_name}</dd>
                    </div>
                    <div>
                      <dt>Account name</dt>
                      <dd>{settings.bank_account_name}</dd>
                    </div>
                    <div>
                      <dt>Account number</dt>
                      <dd className="mono">{settings.bank_account_number}</dd>
                    </div>
                    <div>
                      <dt>Amount</dt>
                      <dd>
                        {formatNaira(order.balanceKobo)}
                        {order.deliveryKobo == null && <> + delivery (we&apos;ll confirm)</>}
                      </dd>
                    </div>
                    <div>
                      <dt>Reference</dt>
                      <dd className="mono">{order.ref}</dd>
                    </div>
                  </dl>
                ) : (
                  <p>Our team will call you to confirm your order and share payment details.</p>
                )}
                <p className="summary-note">
                  We recommend waiting for our call confirming stock and delivery cost before you pay. We will never ask you
                  to pay into a personal account.
                </p>
                {settings.whatsapp && (
                  <a
                    className="button button-whatsapp"
                    href={whatsappLink(settings.whatsapp, `Hello ${settings.brand_name}, I placed order ${order.ref}. I'd like to confirm delivery and payment.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon size={20} /> Confirm on WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>

          <aside className="order-summary">
            <h2>Order {order.ref}</h2>
            <ul className="summary-lines">
              {order.items.map((i, idx) => (
                <li key={idx}>
                  <span>
                    {i.qty} × {i.slug ? <Link href={`/products/${i.slug}`}>{i.name}</Link> : i.name}
                  </span>
                  <b>{formatNaira(i.unitPriceKobo * i.qty)}</b>
                </li>
              ))}
            </ul>
            <dl>
              <div>
                <dt>Subtotal</dt>
                <dd>{formatNaira(order.subtotalKobo)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{order.deliveryKobo != null ? formatNaira(order.deliveryKobo) : "To be confirmed"}</dd>
              </div>
              <div className="order-total">
                <dt>Total</dt>
                <dd>{formatNaira(order.totalKobo)}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{paid ? "Paid" : partPaid ? "Part paid" : "Not yet paid"}</dd>
              </div>
              {partPaid && (
                <>
                  <div>
                    <dt>Received</dt>
                    <dd>{formatNaira(order.amountPaidKobo)}</dd>
                  </div>
                  <div className="order-total">
                    <dt>Balance due</dt>
                    <dd>{formatNaira(order.balanceKobo)}</dd>
                  </div>
                </>
              )}
            </dl>
            <p className="summary-note">
              Delivering to {order.address}, {order.city}, {order.state}
            </p>
            <Link href="/products" className="text-link">
              Continue shopping <ArrowIcon />
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
