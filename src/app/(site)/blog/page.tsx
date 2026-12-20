import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { readingMinutes } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Solar Guides, News & Tips for Nigeria",
  description: "Practical guides on sizing inverters, choosing lithium batteries, maintaining solar systems and growing a solar business in Nigeria.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const [posts, all] = await Promise.all([getPosts({ category }), getPosts()]);
  const categories = [...new Set(all.map((p) => p.category))];
  return (
    <>
      <PageHero eyebrow="LEARN" title="Solar, explained simply." intro="Guides, product news and practical tips from our team." crumbs={[{ name: "Blog" }]} />
      <section className="section-tight">
        <div className="page-shell">
          <div className="chip-row">
            <Link href="/blog" className={`chip${!category ? " is-active" : ""}`}>
              All
            </Link>
            {categories.map((c) => (
              <Link key={c} href={`/blog?category=${encodeURIComponent(c)}`} className={`chip${category === c ? " is-active" : ""}`}>
                {c}
              </Link>
            ))}
          </div>
          <div className="post-grid">
            {posts.map((p) => (
              <Link href={`/blog/${p.slug}`} className="post-card" key={p.id}>
                {p.coverImage && <div className="post-cover" style={{ backgroundImage: `url("${p.coverImage}")` }} />}
                <span className="post-meta">
                  {p.category} · {formatDate(p.publishedAt)} · {readingMinutes(p.body)} min read
                </span>
                <h2>{p.title}</h2>
                <p>{p.excerpt}</p>
                <span className="text-link">
                  Read guide <ArrowIcon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
