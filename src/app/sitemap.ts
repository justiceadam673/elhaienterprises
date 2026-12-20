import type { MetadataRoute } from "next";
import { SOLUTIONS } from "@/lib/content";
import { getCategories, getPosts, getProducts, getProjects } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

const iso = (s: string) => new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, posts, projects] = await Promise.all([getCategories(), getProducts(), getPosts(), getProjects()]);
  const now = new Date();
  const staticPages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "daily"],
    ["/products", 0.9, "daily"],
    ["/solutions", 0.8, "monthly"],
    ["/tools/solar-calculator", 0.8, "monthly"],
    ["/partners", 0.7, "monthly"],
    ["/dealers", 0.6, "weekly"],
    ["/about", 0.6, "monthly"],
    ["/projects", 0.6, "weekly"],
    ["/resources", 0.6, "weekly"],
    ["/blog", 0.7, "weekly"],
    ["/faq", 0.6, "monthly"],
    ["/quote", 0.7, "monthly"],
    ["/contact", 0.6, "monthly"],
    ["/privacy", 0.2, "yearly"],
    ["/terms", 0.2, "yearly"],
    ["/cookies", 0.2, "yearly"],
  ];
  return [
    ...staticPages.map(([path, priority, changeFrequency]) => ({ url: absoluteUrl(path), lastModified: now, priority, changeFrequency })),
    ...SOLUTIONS.map((s) => ({ url: absoluteUrl(`/solutions/${s.slug}`), lastModified: now, priority: 0.8, changeFrequency: "monthly" as const })),
    ...categories.map((c) => ({ url: absoluteUrl(`/products/category/${c.slug}`), lastModified: now, priority: 0.85, changeFrequency: "daily" as const })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      lastModified: iso(p.updatedAt),
      priority: 0.8,
      changeFrequency: "weekly" as const,
      images: p.images.map((i) => absoluteUrl(i)),
    })),
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: iso(p.updatedAt), priority: 0.6, changeFrequency: "monthly" as const })),
    ...projects.map((p) => ({ url: absoluteUrl(`/projects/${p.slug}`), lastModified: now, priority: 0.5, changeFrequency: "monthly" as const })),
  ];
}
