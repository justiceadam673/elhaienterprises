import { getPosts, getSettings } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET() {
  const [posts, s] = await Promise.all([getPosts({ limit: 30 }), getSettings()]);
  const items = posts
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${absoluteUrl(`/blog/${p.slug}`)}</link><guid>${absoluteUrl(`/blog/${p.slug}`)}</guid><pubDate>${new Date(p.publishedAt.replace(" ", "T") + "Z").toUTCString()}</pubDate><description>${esc(p.excerpt)}</description><category>${esc(p.category)}</category></item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(s.brand_name)} Guides</title><link>${absoluteUrl("/blog")}</link><description>${esc(s.tagline)}</description><language>en-ng</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
