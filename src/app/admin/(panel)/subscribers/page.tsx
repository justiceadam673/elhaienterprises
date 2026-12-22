import { ConfirmButton, Empty, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { deleteSubscriber } from "../../actions";

export const metadata = { title: "Subscribers" };

export default async function AdminSubscribers({ searchParams }: PageProps<"/admin/subscribers">) {
  await requireUser();
  const sp = await searchParams;
  const rows = await db().prepare("SELECT * FROM newsletter ORDER BY created_at DESC").all() as Record<string, string>[];
  return (
    <>
      <PageHead title="Newsletter subscribers" sub={`${rows.length} people. Copy the list into your email tool (e.g. Mailchimp, Brevo) to send updates.`} />
      <Flash sp={sp} />
      <p className="a-muted">
        Put this unsubscribe link in every newsletter: <code>{absoluteUrl("/newsletter/unsubscribe")}</code>. Copy the list again before each send, so
        people who left are not included.
      </p>
      {rows.length ? (
        <>
          <textarea className="a-mono a-copy" readOnly rows={4} value={rows.map((r) => r.email).join(", ")} aria-label="All subscriber emails" />
          <div className="a-table-wrap">
            <table className="a-table">
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.email}</td>
                    <td>{formatDate(r.created_at)}</td>
                    <td>
                      <form action={deleteSubscriber}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton className="a-btn a-btn-small a-btn-danger" message={`Remove ${r.email}?`}>
                          Remove
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <Empty>No subscribers yet.</Empty>
      )}
    </>
  );
}
