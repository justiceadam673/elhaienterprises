import { Field, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { createUser, updateUser } from "../../actions";

export const metadata = { title: "Users" };

export default async function AdminUsers({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireUser("admin");
  const sp = await searchParams;
  const users = await db().prepare("SELECT * FROM users ORDER BY created_at").all() as Record<string, string>[];
  return (
    <>
      <PageHead title="Users" sub="Administrators can change settings and users. Editors manage products, orders, leads and content." />
      <Flash sp={sp} />
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Last sign-in</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.name} {Number(u.id) === me.id && "(you)"}
                  <small>
                    {u.email} {u.totp_secret ? "· 2FA on" : ""}
                  </small>
                </td>
                <td>
                  <Pill value={Number(u.active) ? "in_stock" : "cancelled"} label={Number(u.active) ? u.role : "disabled"} />
                </td>
                <td>{u.last_login ? formatDate(u.last_login, { dateStyle: "medium", timeStyle: "short" }) : "Never"}</td>
                <td>
                  {Number(u.id) !== me.id && (
                    <div className="a-inline">
                      <form action={updateUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="action" value="role" />
                        <button className="a-btn a-btn-small">Make {u.role === "admin" ? "editor" : "admin"}</button>
                      </form>
                      <form action={updateUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="action" value="toggle" />
                        <button className="a-btn a-btn-small" data-confirm={`${Number(u.active) ? "Disable" : "Enable"} ${u.email}?`}>
                          {Number(u.active) ? "Disable" : "Enable"}
                        </button>
                      </form>
                      <form action={updateUser} className="a-inline">
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="action" value="reset" />
                        <input name="password" type="password" placeholder="New password" minLength={10} required autoComplete="new-password" />
                        <button className="a-btn a-btn-small">Reset</button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={createUser} className="a-card a-form">
        <h2>Add a team member</h2>
        <div className="a-fields">
          <Field label="Name">
            <input name="name" required />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required />
          </Field>
          <Field label="Temporary password" hint="10+ characters, letters and numbers. Ask them to change it">
            <input name="password" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          <Field label="Role">
            <select name="role" defaultValue="editor">
              <option value="editor">Editor</option>
              <option value="admin">Administrator</option>
            </select>
          </Field>
        </div>
        <button className="a-btn a-btn-primary">Add user</button>
      </form>
    </>
  );
}
