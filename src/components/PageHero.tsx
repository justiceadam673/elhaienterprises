import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
  tone = "light",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs?: { name: string; href?: string }[];
  children?: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <section className={`page-hero page-hero-${tone}`}>
      <div className="page-shell">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="page-hero-grid">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h1>{title}</h1>
            {intro && <p className="page-hero-intro">{intro}</p>}
          </div>
          {children && <div className="page-hero-aside">{children}</div>}
        </div>
      </div>
    </section>
  );
}
