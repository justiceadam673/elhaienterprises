import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ShareLinks } from "@/components/ShareLinks";
import { getPostBySlug, getPosts, getSettings } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { readingMinutes, renderMarkdown } from "@/lib/markdown";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) return { title: "Article not found" };
  return {
    title: p.title,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.title,
      description: p.excerpt,
      url: `/blog/${p.slug}`,
      publishedTime: p.publishedAt.replace(" ", "T") + "Z",
      modifiedTime: p.updatedAt.replace(" ", "T") + "Z",
      images: p.coverImage ? [{ url: p.coverImage }] : undefined,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const [settings, more] = await Promise.all([getSettings(), getPosts({ limit: 4 })]);
  const url = absoluteUrl(`/blog/${post.slug}`);
  return (
    <>
      <PageHero
        eyebrow={post.category.toUpperCase()}
        title={post.title}
        intro={`${formatDate(post.publishedAt)} · ${readingMinutes(post.body)} min read · ${post.author}`}
        crumbs={[{ name: "Blog", href: "/blog" }, { name: post.title }]}
      />
      <section className="section-tight">
        <div className="page-shell article-layout">
          <article>
            {post.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="article-cover" src={post.coverImage} alt="" width={1200} height={630} />
            )}
            <p className="article-lead">{post.excerpt}</p>
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
            <ShareLinks url={url} title={post.title} />
          </article>
          <aside className="resources-aside">
            <div className="aside-cta">
              <strong>Not sure what you need?</strong>
              <p>Our team will size a system for you for free.</p>
              <Link href="/quote" className="button button-primary button-small">
                Get a free quote <ArrowIcon />
              </Link>
            </div>
            <h2>More guides</h2>
            {more
              .filter((m) => m.id !== post.id)
              .slice(0, 3)
              .map((m) => (
                <Link key={m.id} href={`/blog/${m.slug}`}>
                  <small>{m.category}</small>
                  <strong>{m.title}</strong>
                </Link>
              ))}
          </aside>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt.replace(" ", "T") + "Z",
          dateModified: post.updatedAt.replace(" ", "T") + "Z",
          author: { "@type": "Organization", name: post.author },
          publisher: { "@type": "Organization", name: settings.brand_name, logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
          mainEntityOfPage: url,
          image: post.coverImage ? absoluteUrl(post.coverImage) : absoluteUrl("/opengraph-image"),
        }}
      />
    </>
  );
}
