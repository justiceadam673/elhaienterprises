import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { HeroMotion } from "@/components/HeroMotion";
import {
  ArrowIcon,
  BuildingIcon,
  HomeIcon,
  ShieldIcon,
  SunIcon,
  ToolIcon,
  TruckIcon,
  WhatsAppIcon,
  BoltIcon,
} from "@/components/icons";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getCategories, getPosts, getProducts, getSettings } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { SOLUTIONS } from "@/lib/content";
import { whatsappLink } from "@/lib/site";

const AUDIENCES = ["Solar installers", "Electrical dealers", "Regional distributors", "Project developers", "Homes & businesses"];

const CATEGORY_ART: Record<string, { label: string; kind?: string }> = {
  inverters: { label: "3.6–12kW" },
  "lithium-batteries": { label: "2.5–14kWh" },
  "solar-panels": { label: "450–550W" },
  "energy-storage-systems": { label: "Kits & C&I" },
  accessories: { label: "Protection" },
};

const PILLARS = [
  { icon: ShieldIcon, title: "Verified specifications", text: "Every product page lists the real ratings you need to size and install correctly, with datasheets to download." },
  { icon: BoltIcon, title: "Right-sized advice", text: "Tell us what you want to power. We recommend the system that fits, not the most expensive one." },
  { icon: TruckIcon, title: "Nationwide delivery", text: "Regional focus on the North-East and North-Central, delivering to all 36 states and the FCT." },
  { icon: ToolIcon, title: "Installer network", text: "We connect you with trained, authorised installers and support them on every job." },
];

const STEPS = [
  { n: "01", t: "Choose or size", d: "Shop the catalogue or use the calculator to find the right system." },
  { n: "02", t: "Order or request a quote", d: "Check out priced items, or send your load list for a tailored quote." },
  { n: "03", t: "Confirm & pay", d: "We confirm stock and delivery, then you pay by transfer or card." },
  { n: "04", t: "Deliver & install", d: "Delivery to your site and installation by an authorised partner." },
];

export default async function HomePage() {
  const [settings, categories, featured, posts] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ sort: "featured" }),
    getPosts({ limit: 3 }),
  ]);
  const featuredProducts = featured.filter((p) => p.featured).slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner page-shell">
          <HeroMotion>
            <div className="hero-copy">
              <div className="hero-kicker">
                <span className="kicker-line" />
                SOLAR · STORAGE · PARTNERSHIPS
              </div>
              <h1>
                Power your
                <br />
                world <span>forward.</span>
              </h1>
              <p className="hero-description">
                Solar inverters, lithium batteries, panels and complete energy-storage systems for Nigerian homes,
                businesses and the installers who power them. Clear specs, honest sizing and nationwide delivery.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/products">
                  Shop products <ArrowIcon />
                </Link>
                <Link className="button button-quiet" href="/tools/solar-calculator">
                  Size my system <ArrowIcon />
                </Link>
              </div>
              <div className="hero-proof">
                <span className="proof-icon" aria-hidden="true">
                  <ShieldIcon size={22} />
                </span>
                <span>
                  <strong>Clear advice. The right fit.</strong>
                  <small>Free system check by our sales engineers before you buy.</small>
                </span>
              </div>
            </div>
          </HeroMotion>

          <HeroMotion visual>
            <div className="hero-visual">
              <div className="hero-image" role="img" aria-label="Solar panels under a golden sunset" />
              <div className="hero-image-shade" />
              <div className="visual-topline">
                <span className="live-dot" />
                BUILT AROUND YOUR ENERGY
              </div>
              <div className="hero-live-card" aria-hidden="true">
                <span>Typical home system</span>
                <strong>5kW · 10.24kWh</strong>
                <div className="hero-live-bars">
                  <i style={{ height: "40%" }} />
                  <i style={{ height: "65%" }} />
                  <i style={{ height: "88%" }} />
                  <i style={{ height: "100%" }} />
                  <i style={{ height: "82%" }} />
                  <i style={{ height: "55%" }} />
                  <i style={{ height: "30%" }} />
                </div>
                <small>Solar yield, 7am to 5pm</small>
              </div>
              <div className="visual-caption">
                <span className="caption-index">HOME · BUSINESS · COMMUNITY</span>
                <p>
                  Energy designed
                  <br />
                  for what matters.
                </p>
                <Link href="/solutions" aria-label="Explore our energy solutions">
                  <ArrowIcon diagonal />
                </Link>
              </div>
              <div className="visual-stamp" aria-hidden="true">
                <span>POWERING</span>
                <strong>possibility</strong>
                <span>EVERY DAY</span>
              </div>
              <div className="visual-sun" aria-hidden="true" />
            </div>
          </HeroMotion>
        </div>
        <div className="hero-foot page-shell">
          <span>MADE FOR NIGERIA</span>
          <span className="hero-foot-rule" />
          <span>HOME · BUSINESS · COMMUNITY</span>
          <a href="#shop" aria-label="Scroll to products">
            SCROLL TO DISCOVER <span>↓</span>
          </a>
        </div>
      </section>

      <section className="audience-strip" aria-label="Who we work with">
        <div className="audience-inner page-shell">
          <span className="audience-label">ENERGY FOR EVERY KIND OF BUILDER</span>
          <div className="audience-list">
            {AUDIENCES.map((a) => (
              <span key={a}>
                <i aria-hidden="true" />
                {a}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space" id="shop">
        <div className="page-shell">
          <Reveal>
            <div className="products-intro">
              <SectionHeading eyebrow="SHOP BY CATEGORY" title="Good energy starts here.">
                Every piece of a dependable solar setup, with the specifications you need to choose with confidence.
              </SectionHeading>
              <Link className="text-link" href="/products">
                View all products <ArrowIcon />
              </Link>
            </div>
          </Reveal>
          <div className="category-grid">
            {categories.map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.06}>
                <Link href={`/products/category/${c.slug}`} className="category-tile">
                  <ProductArt
                    category={c.slug}
                    label={CATEGORY_ART[c.slug]?.label}
                    className="category-art"
                    title={c.name}
                  />
                  <div>
                    <h3>{c.name}</h3>
                    <p>{c.description}</p>
                    <span className="category-count">
                      {c.productCount} product{c.productCount === 1 ? "" : "s"} <ArrowIcon />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="section-space featured-section">
          <div className="page-shell">
            <Reveal>
              <div className="products-intro">
                <SectionHeading eyebrow="BEST SELLERS" title="Popular with homes and installers.">
                  Transparent pricing on our most requested inverters, batteries, panels and kits.
                </SectionHeading>
                <Link className="text-link" href="/products?sort=featured">
                  Shop all <ArrowIcon />
                </Link>
              </div>
            </Reveal>
            <div className="shop-grid">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <p className="catalogue-note">
              Prices include VAT where applicable. Delivery is confirmed by our team based on your location. Need a
              bulk or dealer price? <Link href="/partners">Become a partner</Link>.
            </p>
          </div>
        </section>
      )}

      <section className="calc-band">
        <div className="page-shell calc-band-inner">
          <Reveal>
            <span className="eyebrow eyebrow-light">FREE SOLAR CALCULATOR</span>
            <h2>Know the system you need in 60 seconds.</h2>
            <p>
              Pick the appliances you want to power and how long you use them. We&apos;ll suggest an inverter size,
              battery capacity and number of panels, then match them to products in stock.
            </p>
            <Link href="/tools/solar-calculator" className="button button-light">
              Start sizing <ArrowIcon />
            </Link>
          </Reveal>
          <Reveal className="calc-band-card" delay={0.12}>
            <div className="calc-mini">
              <div className="calc-mini-row">
                <span>Fridge</span>
                <b>150W · 24h</b>
              </div>
              <div className="calc-mini-row">
                <span>1HP inverter AC</span>
                <b>900W · 6h</b>
              </div>
              <div className="calc-mini-row">
                <span>TV, decoder & Wi-Fi</span>
                <b>200W · 8h</b>
              </div>
              <div className="calc-mini-row">
                <span>Lights & fans</span>
                <b>375W · 10h</b>
              </div>
              <div className="calc-mini-result">
                <div>
                  <small>Inverter</small>
                  <strong>5kW</strong>
                </div>
                <div>
                  <small>Battery</small>
                  <strong>10.24kWh</strong>
                </div>
                <div>
                  <small>Panels</small>
                  <strong>8 × 550W</strong>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="solutions-section section-space" id="solutions">
        <div className="page-shell">
          <Reveal>
            <SectionHeading eyebrow="BUILT AROUND YOUR NEEDS" title="One sun. Many ways forward.">
              Every project is different. Explore the systems we supply for homes, businesses and communities.
            </SectionHeading>
          </Reveal>
          <div className="solution-grid">
            {SOLUTIONS.map((s, i) => {
              const Icon = s.slug === "homes" ? HomeIcon : s.slug === "business" ? BuildingIcon : SunIcon;
              return (
                <Reveal key={s.slug} delay={i * 0.1}>
                  <Link className="solution-card" href={`/solutions/${s.slug}`}>
                    <div className="solution-card-top">
                      <span className="solution-number">0{i + 1}</span>
                      <span className="solution-icon" aria-hidden="true">
                        <Icon size={32} />
                      </span>
                    </div>
                    <div className="solution-card-copy">
                      <h3>{s.title}</h3>
                      <p>{s.short}</p>
                      <span className="round-arrow">
                        <ArrowIcon diagonal />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space pillars-section" id="about">
        <div className="page-shell">
          <Reveal>
            <SectionHeading eyebrow="A PARTNER IN YOUR CORNER" title="More than products. A clearer path to power." />
          </Reveal>
          <div className="pillar-grid">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.07}>
                <div className="pillar">
                  <span className="pillar-icon">
                    <p.icon size={24} />
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <ol className="steps-row" aria-label="How buying works">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <span>{s.n}</span>
                  <strong>{s.t}</strong>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="partnership-section" id="partnership">
        <div className="partnership-orbit partnership-orbit-one" aria-hidden="true" />
        <div className="partnership-orbit partnership-orbit-two" aria-hidden="true" />
        <div className="page-shell partnership-content">
          <Reveal>
            <span className="eyebrow eyebrow-light">GROW WITH US</span>
            <h2>
              Let&apos;s build a stronger
              <br />
              solar network together.
            </h2>
            <p>
              Installers, electrical dealers and distributors get partner pricing, product training, technical support
              and customer referrals in their area.
            </p>
            <div className="hero-actions">
              <Link className="button button-light" href="/partners">
                Become a partner <ArrowIcon />
              </Link>
              <Link className="button button-outline-light" href="/dealers">
                Find a dealer
              </Link>
            </div>
          </Reveal>
          <Reveal className="partnership-aside" delay={0.16}>
            <div className="partner-symbol" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <span>
              BETTER ENERGY
              <br />
              MOVES US ALL.
            </span>
          </Reveal>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section-space">
          <div className="page-shell">
            <Reveal>
              <div className="products-intro">
                <SectionHeading eyebrow="LEARN" title="Solar, explained simply.">
                  Practical guides to help you choose, install and look after your system.
                </SectionHeading>
                <Link className="text-link" href="/blog">
                  All guides <ArrowIcon />
                </Link>
              </div>
            </Reveal>
            <div className="post-grid">
              {posts.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}>
                  <Link href={`/blog/${p.slug}`} className="post-card">
                    <span className="post-meta">
                      {p.category} · {formatDate(p.publishedAt)}
                    </span>
                    <h3>{p.title}</h3>
                    <p>{p.excerpt}</p>
                    <span className="text-link">
                      Read guide <ArrowIcon />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="contact-section section-space" id="contact">
        <div className="page-shell contact-layout">
          <Reveal className="contact-copy">
            <SectionHeading eyebrow="LET'S TALK SOLAR" title="Tell us what you're powering.">
              Share a few details and our sales team will recommend the right system and send you a quote, usually
              within one working day.
            </SectionHeading>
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
          </Reveal>
          <Reveal className="quote-card" delay={0.1}>
            <EnquiryForm type="quote" whatsapp={settings.whatsapp} brand={settings.brand_name} title="REQUEST A QUOTE" submitLabel="Get my quote" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
