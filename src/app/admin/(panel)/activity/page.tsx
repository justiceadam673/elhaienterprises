import { PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Activity log" };

export default async function Activity() {
  await requireUser("admin");
  const rows = await db().prepare("SELECT * FROM activity ORDER BY id DESC LIMIT 300").all() as Record<string, string>[];
  return (
    <>
      <PageHead title="Activity log" sub="The last 300 actions taken in the dashboard, including failed sign-ins." />
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Detail</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.created_at, { dateStyle: "short", timeStyle: "short" })}</td>
                <td>{r.user_email || "—"}</td>
                <td>
                  <code>{r.action}</code>
                </td>
                <td className="a-clip">{r.detail}</td>
                <td>{r.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
