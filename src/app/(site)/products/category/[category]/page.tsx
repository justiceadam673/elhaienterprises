import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/Catalog";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getCategories, getProducts } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

async function findCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params, searchParams }: PageProps<"/products/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = await findCategory(category);
  if (!c) return { title: "Category not found" };
  const filtered = Object.keys(await searchParams).length > 0;
  return {
    title: `${c.name} in Nigeria: Prices & Specs`,
    description: c.seoIntro || c.description,
    alternates: { canonical: `/products/category/${c.slug}` },
    openGraph: { title: `${c.name} | Elhai Energy`, description: c.seoIntro || c.description, url: `/products/category/${c.slug}` },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/products/category/[category]">) {
  const { category } = await params;
  const c = await findCategory(category);
  if (!c) notFound();
  const products = await getProducts({ category: c.slug });
  return (
    <>
      <PageHero eyebrow="SHOP" title={c.name} intro={c.seoIntro || c.description} crumbs={[{ name: "Shop", href: "/products" }, { name: c.name }]} />
      <section className="section-tight">
        <div className="page-shell">
          <Catalog searchParams={await searchParams} category={c.slug} />
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: c.name,
          description: c.seoIntro,
          url: absoluteUrl(`/products/category/${c.slug}`),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/products/${p.slug}`), name: p.name })),
          },
        }}
      />
    </>
  );
}
