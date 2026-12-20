import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CheckIcon, WhatsAppIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request a Solar Quote",
  description: "Get a free, tailored quote for solar inverters, lithium batteries, panels or a complete system. Bulk and dealer pricing available. Reply within one working day.",
  alternates: { canonical: "/quote" },
};

export default async function QuotePage({ searchParams }: PageProps<"/quote">) {
  const sp = await searchParams;
  const s = await getSettings();
  const product = typeof sp.product === "string" ? sp.product.slice(0, 300) : "";
  const message = typeof sp.message === "string" ? sp.message.slice(0, 2000) : "";
  return (
    <>
      <PageHero
        eyebrow="REQUEST A QUOTE"
        title="Tell us what you're powering."
        intro="Share your requirements and our sales engineers will recommend the right equipment and send a quote, usually within one working day."
        crumbs={[{ name: "Request a quote" }]}
      />
      <section className="section-tight">
        <div className="page-shell contact-layout">
          <div className="contact-copy">
            <ul className="benefit-list">
              {[
                ["Free system check", "We review your loads so you don't over- or under-buy."],
                ["Current pricing", "Accurate prices for fast-moving items, bulk and project orders."],
                ["Dealer & installer rates", "Partner pricing for trade customers."],
                ["Attach a load list", "Upload a PDF, photo or spreadsheet of your appliances or project brief."],
              ].map(([t, d]) => (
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
            {s.whatsapp && (
              <a className="contact-aside" href={whatsappLink(s.whatsapp, `Hello ${s.brand_name}, I'd like a quote${product ? ` for ${product}` : ""}.`)} target="_blank" rel="noopener noreferrer">
                <span className="contact-aside-icon">
                  <WhatsAppIcon />
                </span>
                <p>
                  <strong>Prefer WhatsApp?</strong>
                  <br />
                  Send us your request directly.
                </p>
              </a>
            )}
          </div>
          <div className="quote-card">
            <EnquiryForm type="quote" whatsapp={s.whatsapp} brand={s.brand_name} title="REQUEST A QUOTE" submitLabel="Get my quote" defaults={{ productInterest: product, message }} />
          </div>
        </div>
      </section>
    </>
  );
}
