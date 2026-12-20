"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ items }: { items: { href: string; label: string; badge?: number }[] }) {
  const pathname = usePathname();
  return (
    <nav className="a-nav" aria-label="Admin">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={active ? "is-active" : undefined} onClick={() => {
            const t = document.getElementById("a-menu") as HTMLInputElement | null;
            if (t) t.checked = false;
          }}>
            {i.label}
            {i.badge ? <span className="a-badge">{i.badge}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
