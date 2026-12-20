import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getProjectBySlug } from "@/lib/data";
import { APPLICATION_LABELS } from "@/lib/format";
import { renderMarkdown, stripMarkdown } from "@/lib/markdown";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) return { title: "Project not found" };
  const description = (p.systemSummary || stripMarkdown(p.body)).slice(0, 160);
  return {
    title: `${p.title}, ${p.location}`,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description, images: p.coverImage ? [{ url: p.coverImage }] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();
  return (
    <>
      <PageHero
        eyebrow={`${APPLICATION_LABELS[p.segment] ?? p.segment} · ${p.location}`.toUpperCase()}
        title={p.title}
        intro={p.systemSummary}
        crumbs={[{ name: "Projects", href: "/projects" }, { name: p.title }]}
      >
        {p.coverImage && <div className="page-hero-image" style={{ backgroundImage: `url("${p.coverImage}")` }} role="img" aria-label={p.title} />}
      </PageHero>
      <section className="section-tight">
        <div className="page-shell narrow">
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.body) }} />
          {p.gallery.length > 0 && (
            <div className="project-gallery">
              {p.gallery.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={p.title} loading="lazy" width={800} height={600} />
              ))}
            </div>
          )}
          <Link href="/quote" className="button button-primary">
            Get a similar system <ArrowIcon />
          </Link>
        </div>
      </section>
    </>
  );
}
