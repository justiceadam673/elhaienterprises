import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getProjects } from "@/lib/data";
import { APPLICATION_LABELS } from "@/lib/format";

export const metadata: Metadata = {
  title: "Solar Projects & Case Studies in Nigeria",
  description: "Real solar and energy-storage installations for homes, businesses and communities across Nigeria.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHero eyebrow="PROJECTS" title="Real systems, real results." intro="A look at installations completed with our equipment and partners." crumbs={[{ name: "Projects" }]} />
      <section className="section-tight">
        <div className="page-shell">
          {projects.length ? (
            <div className="project-grid">
              {projects.map((p) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="project-card">
                  <div className="project-media" style={p.coverImage ? { backgroundImage: `url("${p.coverImage}")` } : undefined} />
                  <div>
                    <span className="shop-card-cat">
                      {APPLICATION_LABELS[p.segment] ?? p.segment} · {p.location}
                    </span>
                    <h2>{p.title}</h2>
                    <p>{p.systemSummary}</p>
                    <span className="text-link">
                      View project <ArrowIcon />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>Project stories are on the way.</h2>
              <p>We&apos;re documenting recent installations with our partners. In the meantime, ask us for references in your area.</p>
              <Link href="/contact" className="button button-primary">
                Ask for references <ArrowIcon />
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
