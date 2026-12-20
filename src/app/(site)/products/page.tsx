import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { PageHero } from "@/components/PageHero";

export async function generateMetadata({ searchParams }: PageProps<"/products">): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.keys(sp).length > 0;
  return {
    title: "Shop Solar Inverters, Lithium Batteries & Solar Panels",
    description:
      "Browse hybrid and off-grid inverters, LiFePO4 lithium batteries, solar panels and complete energy-storage systems with prices in naira and delivery across Nigeria.",
    alternates: { canonical: "/products" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <PageHero
        eyebrow="SHOP"
        title="Solar products for every kind of builder."
        intro="Inverters, lithium batteries, panels and complete systems with clear specifications and transparent pricing. Can't find it? Request a quote and we'll source it."
        crumbs={[{ name: "Shop" }]}
      />
      <section className="section-tight">
        <div className="page-shell">
          <Catalog searchParams={await searchParams} />
        </div>
      </section>
    </>
  );
}
