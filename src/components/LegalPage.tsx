import type { ReactNode } from "react";
import { PageHero } from "./PageHero";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero title={title} intro={`Last updated ${updated}`} crumbs={[{ name: title }]} />
      <section className="section-tight">
        <div className="page-shell narrow prose legal">{children}</div>
      </section>
    </>
  );
}
