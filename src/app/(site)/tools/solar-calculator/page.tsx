import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SolarCalculator } from "@/components/SolarCalculator";
import { getProducts, getSettings, toCalcProducts } from "@/lib/data";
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
        title="Solar system calculator"
        intro="Add the appliances you want to power and how long you use them. We'll recommend an inverter, battery and solar array, and match them to products you can order today."
        crumbs={[{ name: "Solar calculator" }]}
      />
      <section className="section-tight">
        <div className="page-shell">
          <SolarCalculator
            whatsapp={s.whatsapp}
            brand={s.brand_name}
            products={toCalcProducts(products)}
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
