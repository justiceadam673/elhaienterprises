import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ArrowIcon, CheckIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SOLUTIONS } from "@/lib/content";
import { getProducts, getSettings } from "@/lib/data";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/solutions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  if (!s) return {};
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    alternates: { canonical: `/solutions/${s.slug}` },
    openGraph: { title: s.metaTitle, description: s.metaDescription, url: `/solutions/${s.slug}`, images: [{ url: s.image }] },
  };
}

export default async function SolutionPage({ params }: PageProps<"/solutions/[slug]">) {
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  if (!s) notFound();
  const [settings, products] = await Promise.all([getSettings(), getProducts({ application: s.segment })]);
  const picks = products.filter((p) => s.categories.includes(p.categorySlug)).slice(0, 4);

  return (
    <>
      <PageHero eyebrow={s.title.toUpperCase()} title={s.hero} intro={s.intro} crumbs={[{ name: "Solutions", href: "/solutions" }, { name: s.title }]}>
        <div className="page-hero-image" style={{ backgroundImage: `url("${s.image}")` }} role="img" aria-label={s.title} />
      </PageHero>

      <section className="section-tight">
        <div className="page-shell">
          <div className="pillar-grid">
            {s.benefits.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.06}>
                <div className="pillar">
                  <span className="pillar-icon">
                    <CheckIcon size={22} />
                  </span>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="page-shell">
          <div className="section-heading">
            <span className="eyebrow">TYPICAL SYSTEMS</span>
            <h2>A starting point for your project</h2>
            <p>Every site is different. Use these as a guide, then let us size yours properly.</p>
          </div>
          <div className="typical-table" role="table">
            <div role="row" className="typical-head">
              <span role="columnheader">Site</span>
              <span role="columnheader">Typical system</span>
              <span role="columnheader">Runs</span>
            </div>
            {s.typical.map((t) => (
              <div role="row" key={t.label}>
                <strong role="cell">{t.label}</strong>
                <span role="cell">{t.system}</span>
                <span role="cell">{t.runs}</span>
              </div>
            ))}
          </div>
          <div className="hero-actions">
            <Link href="/tools/solar-calculator" className="button button-primary">
              Size my system <ArrowIcon />
            </Link>
            <Link href="/products" className="button button-quiet">
              Browse products
            </Link>
          </div>
        </div>
      </section>

      {picks.length > 0 && (
        <section className="section-tight">
          <div className="page-shell">
            <div className="section-heading">
              <span className="eyebrow">RECOMMENDED EQUIPMENT</span>
              <h2>Popular for {s.title.toLowerCase()}</h2>
            </div>
            <div className="shop-grid">
              {picks.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="contact-section section-space">
        <div className="page-shell contact-layout">
          <div className="contact-copy">
            <div className="section-heading">
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>From first message to switched on.</h2>
            </div>
            <ol className="numbered-steps">
              {s.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="quote-card">
            <EnquiryForm
              type={s.segment === "residential" ? "quote" : "consultation"}
              whatsapp={settings.whatsapp}
              brand={settings.brand_name}
              title={s.segment === "residential" ? "REQUEST A QUOTE" : "BOOK A CONSULTATION"}
              defaults={{ productInterest: `${s.title} system` }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
