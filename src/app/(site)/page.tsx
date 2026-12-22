import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Hero } from "@/components/home/Hero";
import { PowerPath } from "@/components/home/PowerPath";
import { PowerPlanner } from "@/components/home/PowerPlanner";
import { ProductExplorer } from "@/components/home/ProductExplorer";
import { ProductStage } from "@/components/home/ProductStage";
import { RangePanels } from "@/components/home/RangePanels";
import { SolutionStack } from "@/components/home/SolutionStack";
import { ArrowIcon, WhatsAppIcon } from "@/components/icons";
import { RiseText } from "@/components/motion/RiseText";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getCategories, getPosts, getProducts, getSettings, toCalcProducts, type Product } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { getSiteContent, solutionsFrom } from "@/lib/site-content";

const PER_CATEGORY = 8;

/** Only what the cards show, so the page stays light however long the descriptions get. */
const forCard = (p: Product): Product => ({ ...p, description: "", specs: [], highlights: [], images: p.images.slice(0, 1) });

export default async function HomePage() {
  const [settings, content, categories, products, posts] = await Promise.all([
    getSettings(),
    getSiteContent(),
    getCategories(),
    getProducts({ sort: "newest" }),
    getPosts({ limit: 3 }),
  ]);
  const featured = products.filter((p) => p.featured);
  const stage = (featured.length ? featured : products).slice().sort((a, b) => a.sort - b.sort).slice(0, 5).map(forCard);
  const newest = products.slice(0, PER_CATEGORY).map((p) => p.id);
  const perCategory = new Map<string, number>();
  const explorer = products
    .filter((p) => {
      const n = (perCategory.get(p.categorySlug) ?? 0) + 1;
      perCategory.set(p.categorySlug, n);
      return n <= PER_CATEGORY || newest.includes(p.id);
    })
    .map(forCard);
  const solutions = solutionsFrom(content).map(({ slug, title, hero, short, image }) => ({ slug, title, hero, short, image }));

  return (
    <>
      <Hero line1={content.heroLine1} line2={content.heroLine2} text={content.heroText} />

      {content.audiences.length > 0 && (
        <div className="ticker">
          <div className="ticker-run">
            {[0, 1, 2, 3].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0}>
                {content.audiences.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      )}

      {stage.length > 0 && <ProductStage title={content.stageTitle} products={stage} />}

      <section className="section-space range-section">
        <div className="page-shell">
          <SectionHeading title={content.rangeTitle} />
        </div>
        <Reveal>
          <RangePanels categories={categories.filter((c) => c.productCount)} />
        </Reveal>
      </section>

      <section className="planner-section section-space">
        <div className="page-shell">
          <SectionHeading title={content.plannerTitle}>{content.plannerText}</SectionHeading>
          <Reveal>
            <PowerPlanner products={toCalcProducts(products)} />
          </Reveal>
        </div>
      </section>

      {products.length > 0 && (
        <section className="section-space" id="shop">
          <div className="page-shell">
            <SectionHeading title={content.stockTitle} />
            <ProductExplorer products={explorer} categories={categories} newest={newest} />
          </div>
        </section>
      )}

      <section className="solutions-section">
        <div className="page-shell">
          <SectionHeading title={content.solutionsTitle} />
        </div>
        <SolutionStack solutions={solutions} />
      </section>

      <section className="section-space path-section">
        <div className="page-shell">
          <SectionHeading title={content.pathTitle} />
          <PowerPath steps={content.steps} />
          <div className="reasons">
            {content.pillars.map((p, i) => (
              <Reveal key={p.title} delay={(i % 2) * 0.1}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="partner-band">
        <div className="partner-sun" aria-hidden="true" />
        <div className="page-shell">
          <RiseText text={content.partnerTitle} className="partner-title" />
          <Reveal className="partner-row">
            <p>{content.partnerText}</p>
            <div className="hero-actions">
              <Link className="button button-dark" href="/partners">
                Become a partner <ArrowIcon />
              </Link>
              <Link className="button button-outline-dark" href="/dealers">
                Find a dealer
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section-space">
          <div className="page-shell">
            <div className="heading-row">
              <SectionHeading title={content.guidesTitle} />
              <Link className="text-link" href="/blog">
                All guides <ArrowIcon />
              </Link>
            </div>
            <div className="guide-list">
              {posts.map((p) => (
                <Reveal key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="guide">
                    <span>{p.category}</span>
                    <h3>{p.title}</h3>
                    <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                    <ArrowIcon diagonal size={26} />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="contact-section section-space" id="contact">
        <div className="page-shell contact-layout">
          <div className="contact-copy">
            <SectionHeading title={content.contactTitle}>{content.contactText}</SectionHeading>
            {settings.whatsapp && (
              <a
                className="contact-aside"
                href={whatsappLink(settings.whatsapp, `Hello ${settings.brand_name}, I'd like a solar quote.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-aside-icon" aria-hidden="true">
                  <WhatsAppIcon />
                </span>
                <p>
                  <strong>Prefer a quick conversation?</strong>
                  <br />
                  Chat with our team on WhatsApp.
                </p>
              </a>
            )}
          </div>
          <Reveal className="quote-card" delay={0.1}>
            <EnquiryForm type="quote" whatsapp={settings.whatsapp} brand={settings.brand_name} title="Request a quote" submitLabel="Get my quote" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
