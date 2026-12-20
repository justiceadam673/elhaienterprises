import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon, DownloadIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getDownloads, getPosts } from "@/lib/data";
import { formatBytes } from "@/lib/format";

export const metadata: Metadata = {
  title: "Downloads: Datasheets, Manuals, Warranty & Brochures",
  description: "Download solar inverter and lithium battery datasheets, user manuals, warranty documents and brochures.",
  alternates: { canonical: "/resources" },
};

const GROUPS: Record<string, string> = {
  datasheet: "Datasheets",
  manual: "User & installation manuals",
  warranty: "Warranty documents",
  brochure: "Brochures & catalogues",
  other: "Other documents",
};

export default async function ResourcesPage() {
  const [downloads, posts] = await Promise.all([getDownloads(), getPosts({ limit: 4 })]);
  const grouped = Object.entries(GROUPS)
    .map(([k, label]) => ({ label, items: downloads.filter((d) => (GROUPS[d.category] ? d.category : "other") === k) }))
    .filter((g) => g.items.length);
  return (
    <>
      <PageHero
        eyebrow="RESOURCES"
        title="Technical documents and guides."
        intro="Datasheets, manuals and warranty documents for installers and customers, plus practical solar guides."
        crumbs={[{ name: "Resources" }]}
      />
      <section className="section-tight">
        <div className="page-shell resources-layout">
          <div>
            {grouped.length ? (
              grouped.map((g) => (
                <div key={g.label} className="doc-group">
                  <h2>{g.label}</h2>
                  <ul className="doc-rows">
                    {g.items.map((d) => (
                      <li key={d.id}>
                        <a href={d.url} target="_blank" rel="noopener noreferrer">
                          <DownloadIcon />
                          <span>
                            <strong>{d.title}</strong>
                            {d.productName && <small>{d.productName}</small>}
                          </span>
                          {d.sizeBytes ? <em>{formatBytes(d.sizeBytes)}</em> : null}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <h2>Documents are being uploaded.</h2>
                <p>Need a datasheet or manual now? Ask our team and we&apos;ll send it to you on WhatsApp or email.</p>
                <Link href="/contact" className="button button-primary">
                  Request a document <ArrowIcon />
                </Link>
              </div>
            )}
          </div>
          <aside className="resources-aside">
            <h2>Latest guides</h2>
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`}>
                <small>{p.category}</small>
                <strong>{p.title}</strong>
              </Link>
            ))}
            <Link href="/blog" className="text-link">
              All guides <ArrowIcon />
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
