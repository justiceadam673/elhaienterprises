import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Solar FAQs: Inverters, Batteries, Ordering, Delivery & Warranty",
  description: "Answers to common questions about sizing solar inverters and batteries, ordering, payment, delivery, installation and warranty in Nigeria.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const { faqs } = await getSiteContent();
  const groups = [...new Set(faqs.map((f) => f.group))];
  return (
    <>
      <PageHero title="Questions, answered." intro="Can't find what you're looking for? Our team is a message away." crumbs={[{ name: "FAQs" }]} />
      <section className="section-tight">
        <div className="page-shell faq-layout">
          <nav className="faq-nav" aria-label="FAQ topics">
            {groups.map((g) => (
              <a key={g} href={`#${g.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                {g}
              </a>
            ))}
          </nav>
          <div>
            {groups.map((g) => (
              <div key={g} className="faq-group" id={g.toLowerCase().replace(/[^a-z]+/g, "-")}>
                <h2>{g}</h2>
                {faqs.filter((f) => f.group === g).map((f) => (
                  <details key={f.q} id={f.id} className="faq-item">
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            ))}
            <div className="aside-cta">
              <strong>Still have a question?</strong>
              <Link href="/contact" className="button button-primary button-small">
                Contact us <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
