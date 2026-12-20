import Link from "next/link";
import { Empty, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/commerce";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Enquiries & leads" };

export default async function AdminEnquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireUser();
  const sp = await searchParams;
  const type = typeof sp.type === "string" ? sp.type : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const where: string[] = [];
  const args: string[] = [];
  if (type in ENQUIRY_TYPES) {
    where.push("type = ?");
    args.push(type);
  }
  if ((ENQUIRY_STATUSES as readonly string[]).includes(status)) {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(name ILIKE ? OR phone ILIKE ? OR email ILIKE ? OR business_name ILIKE ? OR product_interest ILIKE ?)");
    args.push(...Array(5).fill(`%${q}%`));
  }
  const rows = await db()
    .prepare(`SELECT * FROM enquiries ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 500`)
    .all(...args) as Record<string, unknown>[];
  const exportHref = `/admin/enquiries/export?${new URLSearchParams({ type, status, q }).toString()}`;
  return (
    <>
      <PageHead
        title="Enquiries & leads"
        sub="Quote requests, contact messages, calculator results and dealer applications."
        actions={
          <a href={exportHref} className="a-btn">
            Download CSV
          </a>
        }
      />
      <Flash sp={sp} />
      <form className="a-filters">
        <input name="q" defaultValue={q} placeholder="Name, phone, business, product" />
        <select name="type" defaultValue={type}>
          <option value="">All types</option>
          {Object.entries(ENQUIRY_TYPES).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="a-btn">Filter</button>
      </form>
      {rows.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Type</th>
                <th>Interest</th>
                <th>Location</th>
                <th>Status</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={String(e.id)}>
                  <td>
                    <Link href={`/admin/enquiries/${e.id}`}>{String(e.name)}</Link>
                    <small>
                      {String(e.phone)}
                      {e.business_name ? ` · ${e.business_name}` : ""}
                    </small>
                  </td>
                  <td>{ENQUIRY_TYPES[String(e.type)]}</td>
                  <td className="a-clip">{String(e.product_interest || e.message || "—")}</td>
                  <td>{[e.city, e.state].filter(Boolean).join(", ") || "—"}</td>
                  <td>
                    <Pill value={String(e.status)} />
                  </td>
                  <td>{formatDate(String(e.created_at), { dateStyle: "medium", timeStyle: "short" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>No enquiries match.</Empty>
      )}
    </>
  );
}
