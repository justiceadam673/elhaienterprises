import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Talk to our solar sales and support team by phone, WhatsApp or email. Product advice, quotes, orders and after-sales support.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const address = [s.address, s.city, s.state].filter(Boolean).join(", ");
  const mapQuery = address ? encodeURIComponent(`${address}, Nigeria`) : "";
  return (
    <>
      <PageHero eyebrow="CONTACT" title="We're here to help." intro="Product questions, quotes, orders or after-sales support: reach the team the way that suits you." crumbs={[{ name: "Contact" }]} />
      <section className="section-tight">
        <div className="page-shell contact-layout">
          <div className="contact-copy">
            <ul className="contact-cards">
              {s.whatsapp && (
                <li>
                  <a href={whatsappLink(s.whatsapp, `Hello ${s.brand_name}, `)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon />
                    <span>
                      <strong>WhatsApp</strong>
                      {s.whatsapp}
                    </span>
                  </a>
                </li>
              )}
              {s.phone && (
                <li>
                  <a href={telLink(s.phone)}>
                    <PhoneIcon />
                    <span>
                      <strong>Call</strong>
                      {s.phone}
                    </span>
                  </a>
                </li>
              )}
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`}>
                    <MailIcon />
                    <span>
                      <strong>Email</strong>
                      {s.email}
                    </span>
                  </a>
                </li>
              )}
              {address && (
                <li>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">
                    <PinIcon />
                    <span>
                      <strong>Visit</strong>
                      {address}
                    </span>
                  </a>
                </li>
              )}
            </ul>
            {s.opening_hours && <p className="summary-note">Opening hours: {s.opening_hours}</p>}
            {mapQuery && (
              <iframe
                className="map-embed"
                title="Our location on Google Maps"
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
          <div className="quote-card">
            <EnquiryForm type="contact" whatsapp={s.whatsapp} brand={s.brand_name} title="SEND US A MESSAGE" submitLabel="Send message" />
          </div>
        </div>
      </section>
    </>
  );
}
