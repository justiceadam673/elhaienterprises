import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CheckIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Become a Solar Dealer, Installer or Distributor Partner",
  description:
    "Join our solar dealer and installer network in Nigeria. Partner pricing, product training, technical support, marketing material and customer referrals.",
  alternates: { canonical: "/partners" },
};

const BENEFITS = [
  ["Partner pricing", "Competitive dealer and distributor pricing with volume tiers."],
  ["Stock updates", "Regular availability and price updates so you can quote with confidence."],
  ["Training", "Product, installation and commissioning training for your technicians."],
  ["Technical support", "Help with system design, configuration and troubleshooting."],
  ["Marketing support", "Datasheets, brochures and product photos for your customers."],
  ["Referrals & listing", "A listing on our dealer locator and customer referrals in your area."],
];

export default async function PartnersPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="PARTNERS"
        title="Grow your solar business with us."
        intro="We work with installers, electrical dealers and regional distributors across Nigeria, with a particular focus on the North-East and North-Central regions."
        crumbs={[{ name: "Partners" }]}
      />
      <section className="section-tight">
        <div className="page-shell contact-layout">
          <div className="contact-copy">
            <div className="section-heading">
              <span className="eyebrow">WHAT PARTNERS GET</span>
              <h2>Everything you need to sell and install with confidence.</h2>
            </div>
            <ul className="benefit-list">
              {BENEFITS.map(([t, d]) => (
                <li key={t}>
                  <span>
                    <CheckIcon size={16} />
                  </span>
                  <p>
                    <strong>{t}</strong>
                    {d}
                  </p>
                </li>
              ))}
            </ul>
            <div className="section-heading">
              <span className="eyebrow">WHO WE&apos;RE LOOKING FOR</span>
              <p>
                Registered businesses or established traders, technically capable installers, and partners committed to
                correct installation and honest after-sales support.
              </p>
            </div>
          </div>
          <div className="quote-card">
            <EnquiryForm type="dealer" whatsapp={s.whatsapp} brand={s.brand_name} title="PARTNERSHIP APPLICATION" submitLabel="Apply now" />
          </div>
        </div>
      </section>
    </>
  );
}
