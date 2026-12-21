import Link from "next/link";
import { Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { ENQUIRY_TYPES, ORDER_STATUSES, paystackEnabled } from "@/lib/commerce";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { formatDate, formatNaira } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export const metadata = { title: "Dashboard" };

type Row = Record<string, unknown>;

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const sp = await searchParams;
  const s = await getSettings();
  const q = async (sql: string, ...a: (string | number)[]) => (await db().prepare(sql).get(...a)) as Row;
  const all = async (sql: string, ...a: (string | number)[]) => (await db().prepare(sql).all(...a)) as Row[];

  const month = "date_trunc('month', created_at) = date_trunc('month', now())";
  const kpi = {
    ordersMonth: Number((await q(`SELECT COUNT(*) n FROM orders WHERE ${month} AND status != 'cancelled'`)).n),
    revenueMonth: Number((await q(`SELECT COALESCE(SUM(amount_paid_kobo),0) n FROM orders WHERE ${month} AND status != 'cancelled'`)).n),
    pipeline: Number((await q(`SELECT COALESCE(SUM(total_kobo - amount_paid_kobo),0) n FROM orders WHERE payment_status != 'paid' AND status != 'cancelled'`)).n),
    newLeads: Number((await q(`SELECT COUNT(*) n FROM enquiries WHERE status = 'new'`)).n),
    leadsMonth: Number((await q(`SELECT COUNT(*) n FROM enquiries WHERE ${month}`)).n),
    dealerApps: Number((await q(`SELECT COUNT(*) n FROM enquiries WHERE type = 'dealer' AND ${month}`)).n),
    products: Number((await q(`SELECT COUNT(*) n FROM products WHERE published = 1`)).n),
    samples: Number((await q(`SELECT COUNT(*) n FROM products WHERE is_sample = 1 AND published = 1`)).n),
    subscribers: Number((await q(`SELECT COUNT(*) n FROM newsletter`)).n),
  };
  const byType = await all(`SELECT type, COUNT(*) n FROM enquiries WHERE created_at >= now() - interval '90 days' GROUP BY type ORDER BY n DESC`);
  const byState = await all(
    `SELECT state, COUNT(*) n FROM (SELECT state FROM enquiries WHERE state != '' AND created_at >= now() - interval '90 days'
       UNION ALL SELECT state FROM orders WHERE created_at >= now() - interval '90 days') AS s GROUP BY state ORDER BY n DESC LIMIT 8`,
  );
  const maxType = Math.max(1, ...byType.map((r) => Number(r.n)));
  const maxState = Math.max(1, ...byState.map((r) => Number(r.n)));
  const orders = await all(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 6`);
  const leads = await all(`SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 6`);

  const checklist: [boolean, string, string][] = [
    [Boolean(s.phone && s.whatsapp), "Add your phone and WhatsApp numbers", "/admin/settings"],
    [Boolean(s.email && (s.sales_email || process.env.SALES_EMAIL)), "Add your business and sales email addresses", "/admin/settings"],
    [Boolean(s.address), "Add your office address", "/admin/settings"],
    [Boolean(s.bank_account_number), "Add company bank details for transfers", "/admin/settings"],
    [kpi.samples === 0, `Replace or confirm ${kpi.samples} sample product${kpi.samples === 1 ? "" : "s"} with verified specs and prices`, "/admin/products?sample=1"],
    [Boolean(process.env.RESEND_API_KEY), "Connect email sending (RESEND_API_KEY) so you get notified of leads", "/admin/settings#integrations"],
    [!SITE_URL.includes("localhost"), "Set your live web address (NEXT_PUBLIC_SITE_URL)", "/admin/settings#integrations"],
    [Boolean(process.env.NEXT_PUBLIC_GA_ID), "Connect Google Analytics (NEXT_PUBLIC_GA_ID)", "/admin/settings#integrations"],
    [paystackEnabled(), "Optional: enable card payments (PAYSTACK_SECRET_KEY)", "/admin/settings#integrations"],
    [Boolean(process.env.CRON_SECRET), "Turn on daily backups (CRON_SECRET)", "/admin/settings#integrations"],
    [user.totpEnabled, "Turn on two-factor sign-in for your account", "/admin/account"],
  ];
  const todo = checklist.filter(([done]) => !done);

  return (
    <>
      <PageHead title={`Welcome, ${user.name.split(" ")[0]}`} sub={formatDate(new Date().toISOString(), { dateStyle: "full" })} />
      <Flash sp={sp} />
      {sp.welcome && <div className="a-flash a-flash-ok">Your administrator account is ready. Start with the setup checklist below.</div>}

      <div className="a-kpis">
        <Link href="/admin/orders" className="a-kpi">
          <small>Orders this month</small>
          <strong>{kpi.ordersMonth}</strong>
        </Link>
        <Link href="/admin/orders?payment=paid" className="a-kpi">
          <small>Paid revenue this month</small>
          <strong>{formatNaira(kpi.revenueMonth)}</strong>
        </Link>
        <Link href="/admin/orders?payment=unpaid" className="a-kpi">
          <small>Awaiting payment</small>
          <strong>{formatNaira(kpi.pipeline)}</strong>
        </Link>
        <Link href="/admin/enquiries?status=new" className="a-kpi a-kpi-accent">
          <small>New leads to contact</small>
          <strong>{kpi.newLeads}</strong>
        </Link>
        <Link href="/admin/enquiries" className="a-kpi">
          <small>Leads this month</small>
          <strong>{kpi.leadsMonth}</strong>
        </Link>
        <Link href="/admin/enquiries?type=dealer" className="a-kpi">
          <small>Dealer applications (month)</small>
          <strong>{kpi.dealerApps}</strong>
        </Link>
      </div>

      {todo.length > 0 && (
        <section className="a-card">
          <h2>Launch checklist</h2>
          <ul className="a-checklist">
            {checklist.map(([done, label, href]) => (
              <li key={label} className={done ? "is-done" : undefined}>
                <span>{done ? "✓" : "○"}</span>
                {done ? label : <Link href={href}>{label}</Link>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="a-grid-2">
        <section className="a-card">
          <div className="a-card-head">
            <h2>Recent orders</h2>
            <Link href="/admin/orders">All orders →</Link>
          </div>
          {orders.length ? (
            <table className="a-table">
              <tbody>
                {orders.map((o) => (
                  <tr key={String(o.id)}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>{String(o.ref)}</Link>
                      <small>
                        {String(o.customer_name)} · {String(o.state)}
                      </small>
                    </td>
                    <td>{formatNaira(Number(o.total_kobo))}</td>
                    <td>
                      <Pill value={String(o.status)} label={ORDER_STATUSES[String(o.status) as keyof typeof ORDER_STATUSES]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="a-muted">No orders yet.</p>
          )}
        </section>
        <section className="a-card">
          <div className="a-card-head">
            <h2>Latest leads</h2>
            <Link href="/admin/enquiries">All leads →</Link>
          </div>
          {leads.length ? (
            <table className="a-table">
              <tbody>
                {leads.map((e) => (
                  <tr key={String(e.id)}>
                    <td>
                      <Link href={`/admin/enquiries/${e.id}`}>{String(e.name)}</Link>
                      <small>
                        {ENQUIRY_TYPES[String(e.type)]} · {String(e.state) || "—"}
                      </small>
                    </td>
                    <td>{formatDate(String(e.created_at))}</td>
                    <td>
                      <Pill value={String(e.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="a-muted">No enquiries yet.</p>
          )}
        </section>
      </div>

      <div className="a-grid-2">
        <section className="a-card">
          <h2>Leads by type (90 days)</h2>
          {byType.length ? (
            <ul className="a-bars">
              {byType.map((r) => (
                <li key={String(r.type)}>
                  <span>{ENQUIRY_TYPES[String(r.type)] ?? String(r.type)}</span>
                  <i style={{ width: `${(Number(r.n) / maxType) * 100}%` }} />
                  <b>{String(r.n)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-muted">No data yet.</p>
          )}
        </section>
        <section className="a-card">
          <h2>Demand by state (90 days)</h2>
          {byState.length ? (
            <ul className="a-bars">
              {byState.map((r) => (
                <li key={String(r.state)}>
                  <span>{String(r.state)}</span>
                  <i style={{ width: `${(Number(r.n) / maxState) * 100}%` }} />
                  <b>{String(r.n)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-muted">No data yet.</p>
          )}
        </section>
      </div>
      <p className="a-muted">
        {kpi.products} published products · {kpi.subscribers} newsletter subscribers
      </p>
    </>
  );
}
