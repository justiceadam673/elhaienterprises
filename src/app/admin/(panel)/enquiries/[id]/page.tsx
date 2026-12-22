import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton, Field, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/commerce";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/site";
import { deleteEnquiry, updateEnquiry } from "../../../actions";

export const metadata = { title: "Enquiry" };

export default async function AdminEnquiry({ params, searchParams }: PageProps<"/admin/enquiries/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const e = await db().prepare("SELECT * FROM enquiries WHERE id = ?").get(Number(id)) as Record<string, string> | undefined;
  if (!e) notFound();
  const rows: [string, string][] = [
    ["Phone", e.phone],
    ["Email", e.email],
    ["Business", e.business_name],
    ["Customer type", e.customer_type],
    ["Location", [e.city, e.state].filter(Boolean).join(", ")],
    ["Product / system", e.product_interest],
    ["Quantity", e.quantity],
    ["Sent from page", e.source],
  ];
  return (
    <>
      <PageHead
        title={e.name}
        sub={`${ENQUIRY_TYPES[e.type]} · ${formatDate(e.created_at, { dateStyle: "medium", timeStyle: "short" })}`}
        actions={<Link href="/admin/enquiries" className="a-btn">← All enquiries</Link>}
      />
      <Flash sp={sp} />
      <div className="a-grid-2">
        <section className="a-card">
          <div className="a-card-head">
            <h2>Details</h2>
            <Pill value={e.status} />
          </div>
          <dl className="a-dl">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="a-dl-row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          {e.message && (
            <>
              <h3>Message</h3>
              <p className="a-pre">{e.message}</p>
            </>
          )}
          {e.attachment && (
            <p>
              <a className="a-btn" href={/^https?:\/\//.test(e.attachment) ? e.attachment : `/admin/files/${e.attachment}`} target="_blank" rel="noopener noreferrer">
                Download attachment
              </a>
            </p>
          )}
          <div className="a-inline">
            {e.phone && (
              <>
                <a className="a-btn a-btn-primary" href={whatsappLink(e.phone, `Hello ${e.name.split(" ")[0]}, this is Elhai Enterprise following up on your ${ENQUIRY_TYPES[e.type]?.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">
                  Reply on WhatsApp
                </a>
                <a className="a-btn" href={telLink(e.phone)}>
                  Call
                </a>
              </>
            )}
            {e.email && (
              <a className="a-btn" href={`mailto:${e.email}?subject=${encodeURIComponent("Your enquiry with Elhai Enterprise")}`}>
                Email
              </a>
            )}
          </div>
        </section>
        <form action={updateEnquiry} className="a-card a-form">
          <input type="hidden" name="id" value={e.id} />
          <h2>Follow-up</h2>
          <Field label="Status">
            <select name="status" defaultValue={e.status}>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Notes" hint="Calls made, quote sent, next step">
            <textarea name="admin_notes" rows={6} defaultValue={e.admin_notes} />
          </Field>
          <button className="a-btn a-btn-primary">Save</button>
        </form>
      </div>
      {user.role === "admin" && (
        <form action={deleteEnquiry} className="a-danger-zone">
          <input type="hidden" name="id" value={e.id} />
          <ConfirmButton message="Delete this enquiry and any attachment? (Use this for data-deletion requests.)">Delete enquiry</ConfirmButton>
        </form>
      )}
    </>
  );
}
