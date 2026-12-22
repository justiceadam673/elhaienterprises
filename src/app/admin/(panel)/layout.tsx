import Link from "next/link";
import { AdminConfirm } from "@/components/admin/AdminConfirm";
import { AdminNav } from "@/components/admin/AdminNav";
import { BrandMark } from "@/components/BrandMark";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutAction } from "../actions";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireUser();
  const counts = await db()
    .prepare(
      `SELECT (SELECT COUNT(*) FROM enquiries WHERE status = 'new') AS enq,
              (SELECT COUNT(*) FROM orders WHERE status IN ('pending_payment','paid')) AS ord`,
    )
    .get() as { enq: number; ord: number };
  const items = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/orders", label: "Orders", badge: Number(counts.ord) },
    { href: "/admin/enquiries", label: "Enquiries & leads", badge: Number(counts.enq) },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/categories", label: "Categories" },
    { href: "/admin/content", label: "Website content" },
    { href: "/admin/posts", label: "Blog & news" },
    { href: "/admin/projects", label: "Projects" },
    { href: "/admin/downloads", label: "Downloads" },
    { href: "/admin/dealers", label: "Dealers" },
    { href: "/admin/subscribers", label: "Subscribers" },
    ...(user.role === "admin"
      ? [
          { href: "/admin/settings", label: "Site settings" },
          { href: "/admin/users", label: "Users" },
          { href: "/admin/activity", label: "Activity log" },
        ]
      : []),
    { href: "/admin/account", label: "My account" },
  ];
  return (
    <div className="a-shell">
      <input type="checkbox" id="a-menu" className="a-menu-toggle" aria-label="Toggle menu" />
      <aside className="a-side">
        <div className="a-brand">
          <BrandMark href="/admin" />
        </div>
        <AdminNav items={items} />
        <div className="a-user">
          <strong>{user.name}</strong>
          <small>
            {user.email} · {user.role}
          </small>
          <div>
            <Link href="/" target="_blank">
              View site ↗
            </Link>
            <form action={logoutAction}>
              <button className="a-link">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="a-main">
        <header className="a-top">
          <label htmlFor="a-menu" className="a-burger" aria-label="Open menu">
            ☰
          </label>
          <span>Elhai Enterprise admin</span>
          {!user.totpEnabled && (
            <Link href="/admin/account" className="a-top-warn">
              Turn on two-factor sign-in
            </Link>
          )}
        </header>
        <div className="a-content">{children}</div>
      </div>
      <label htmlFor="a-menu" className="a-scrim" aria-hidden="true" />
      <AdminConfirm />
    </div>
  );
}
