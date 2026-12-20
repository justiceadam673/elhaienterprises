import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SolarCalculator } from "@/components/SolarCalculator";
import { getProducts, getSettings } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Solar System Calculator: Size Your Inverter, Battery & Panels",
  description:
    "Free solar calculator for Nigeria. Add your appliances and hours of use to get a recommended inverter size, lithium battery capacity and number of solar panels.",
  alternates: { canonical: "/tools/solar-calculator" },
};

export default async function CalculatorPage() {
  const [products, s] = await Promise.all([getProducts(), getSettings()]);
  return (
    <>
      <PageHero
        eyebrow="FREE TOOL"
        title="Solar system calculator"
        intro="Add the appliances you want to power and how long you use them. We'll recommend an inverter, battery and solar array, and match them to products you can order today."
        crumbs={[{ name: "Solar calculator" }]}
      />
      <section className="section-tight">
        <div className="page-shell">
          <SolarCalculator
            whatsapp={s.whatsapp}
            brand={s.brand_name}
            products={products
              .filter((p) => ["inverters", "lithium-batteries", "solar-panels"].includes(p.categorySlug))
              .map((p) => ({
                id: p.id,
                slug: p.slug,
                name: p.name,
                category: p.categorySlug,
                powerKw: p.powerKw,
                capacityKwh: p.capacityKwh,
                voltage: p.voltage,
                type: p.productType,
                priceKobo: p.showPrice ? p.priceKobo : null,
                purchasable: p.showPrice && p.priceKobo != null && p.stockStatus !== "out_of_stock",
              }))}
          />
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Solar system calculator",
          url: absoluteUrl("/tools/solar-calculator"),
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
        }}
      />
    </>
  );
}
