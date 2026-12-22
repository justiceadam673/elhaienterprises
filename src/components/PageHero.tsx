import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";
import { RiseText } from "./motion/RiseText";

export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
}: {
  /** Only for facts the title does not give, such as a project's location or an order's status. */
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  crumbs?: { name: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="page-hero-scene" aria-hidden="true">
        <i className="page-hero-sun" />
        <i className="page-hero-field" />
      </div>
      <div className="page-shell">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="page-hero-grid">
          <div>
            {eyebrow && <span className="page-hero-tag">{eyebrow}</span>}
            <RiseText as="h1" text={title} />
            {intro && <p className="page-hero-intro">{intro}</p>}
          </div>
          {children && <div className="page-hero-aside">{children}</div>}
        </div>
      </div>
    </section>
  );
}
