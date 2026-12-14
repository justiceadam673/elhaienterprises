"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const products = [
  {
    number: "01",
    title: "Solar inverters",
    description:
      "Hybrid and off-grid inverter options for homes, businesses and larger energy projects.",
    image:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Solar panels on a rooftop under a bright sky",
  },
  {
    number: "02",
    title: "Lithium batteries",
    description:
      "Explore energy storage options and find a capacity to suit your system requirements.",
    image:
      "https://images.unsplash.com/photo-1594818379496-da1e345b0ded?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Modern battery energy storage equipment",
  },
  {
    number: "03",
    title: "Solar panels",
    description:
      "Build a dependable solar setup with panels selected for your installation and use case.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Rows of solar panels in an open field",
  },
  {
    number: "04",
    title: "Energy storage systems",
    description:
      "Bring inverters, batteries and solar generation together for a complete solution.",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Power infrastructure at sunset",
  },
];

const solutions = [
  {
    number: "01",
    title: "For your home",
    description:
      "Find a system for everyday essentials, backup power and more comfortable living.",
    icon: "home",
  },
  {
    number: "02",
    title: "For business",
    description:
      "Explore scalable energy storage for commercial and industrial operations.",
    icon: "building",
  },
  {
    number: "03",
    title: "For communities",
    description:
      "Discuss mini-grid and project requirements with a team that understands your goals.",
    icon: "sun",
  },
];

const audiences = [
  "Solar installers",
  "Electrical dealers",
  "Regional distributors",
  "Project developers",
  "Homes & businesses",
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      className={diagonal ? "arrow-icon arrow-diagonal" : "arrow-icon"}
    >
      <path
        d="M4.75 12h14.5m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrandMark() {
  return (
    <a className="brand" href="#top" aria-label="Elhai Energy home">
      <span className="brand-symbol" aria-hidden="true">
        <span />
      </span>
      <span className="brand-word">
        ELHAI<span>ENERGY</span>
      </span>
    </a>
  );
}

function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  function handleQuoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = [
      "Hello Elhai Energy, I'd like to request a solar quote.",
      `Name: ${formData.get("name")}`,
      `Phone / WhatsApp: ${formData.get("phone")}`,
      `Location: ${formData.get("location")}`,
      `I am a: ${formData.get("customerType")}`,
      `Product or system needed: ${formData.get("requirement")}`,
      `Quantity: ${formData.get("quantity") || "Not specified"}`,
    ].join("\n");

    window.location.assign(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
    );
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main id="top">
      <div className="announcement">
        <span className="announcement-dot" />
        <span>Smarter solar solutions, made for Nigeria</span>
        <a href="#products">
          Explore our range <ArrowIcon />
        </a>
      </div>

      <header className="site-header">
        <div className="nav-shell">
          <BrandMark />
          <button
            type="button"
            className={`menu-toggle${menuOpen ? " is-open" : ""}`}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <nav
            id="primary-navigation"
            className={menuOpen ? "primary-nav is-open" : "primary-nav"}
            aria-label="Main navigation"
          >
            <a href="#products" onClick={closeMenu}>Products</a>
            <a href="#solutions" onClick={closeMenu}>Solutions</a>
            <a href="#partnership" onClick={closeMenu}>Partner with us</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              Talk to our team <ArrowIcon />
            </a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner page-shell">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-kicker">
              <span className="kicker-line" />
              SOLAR, STORAGE &amp; PARTNERSHIPS
            </div>
            <h1>
              Power your
              <br />
              world <span>forward.</span>
            </h1>
            <p className="hero-description">
              Thoughtful solar products and energy-storage solutions for
              Nigerian homes, businesses and the people building a brighter
              energy future.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#products">
                Explore products <ArrowIcon />
              </a>
              <a className="button button-quiet" href="#contact">
                Get a quote <ArrowIcon />
              </a>
            </div>
            <div className="hero-proof">
              <span className="proof-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3.2 19 6v5.3c0 4.7-3 7.8-7 9.5-4-1.7-7-4.8-7-9.5V6l7-2.8Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m9 12 2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>
                <strong>Clear advice. The right fit.</strong>
                <small>Product guidance built around your needs.</small>
              </span>
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-image" role="img" aria-label="Solar panels under a golden sunset" />
            <div className="hero-image-shade" />
            <div className="visual-topline">
              <span className="live-dot" />
              BUILT AROUND YOUR ENERGY
            </div>
            <div className="visual-caption">
              <span className="caption-index">01 / 04</span>
              <p>Energy designed<br />for what matters.</p>
              <a href="#solutions" aria-label="Explore our energy solutions">
                <ArrowIcon diagonal />
              </a>
            </div>
            <div className="visual-stamp" aria-hidden="true">
              <span>POWERING</span>
              <strong>possibility</strong>
              <span>EVERY DAY</span>
            </div>
            <div className="visual-sun" aria-hidden="true" />
          </motion.div>
        </div>
        <div className="hero-foot page-shell">
          <span>MADE FOR NIGERIA</span>
          <span className="hero-foot-rule" />
          <span>HOME · BUSINESS · COMMUNITY</span>
          <a href="#about" aria-label="Scroll to learn more">
            SCROLL TO DISCOVER <span>↓</span>
          </a>
        </div>
      </section>

      <section className="audience-strip" aria-label="Who we work with">
        <div className="audience-inner page-shell">
          <span className="audience-label">ENERGY FOR EVERY KIND OF BUILDER</span>
          <div className="audience-list">
            {audiences.map((audience) => (
              <span key={audience}>
                <i aria-hidden="true" />
                {audience}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="products-section section-space" id="products">
        <div className="page-shell">
          <Reveal>
            <div className="products-intro">
              <SectionHeading eyebrow="THE RIGHT BUILDING BLOCKS" title="Good energy starts here.">
                Explore the essential pieces of a solar setup, with guidance to
                help you choose what works for your project.
              </SectionHeading>
              <a className="text-link" href="#contact">
                Find your fit <ArrowIcon />
              </a>
            </div>
          </Reveal>

          <div className="product-grid">
            {products.map((product, index) => (
              <Reveal key={product.title} delay={index * 0.08}>
                <a className="product-card" href="#contact">
                  <div
                    className="product-image"
                    role="img"
                    aria-label={product.imageAlt}
                    style={{ backgroundImage: `url("${product.image}")` }}
                  >
                    <span className="product-number">{product.number}</span>
                    <span className="product-open" aria-hidden="true">
                      <ArrowIcon diagonal />
                    </span>
                  </div>
                  <div className="product-info">
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <span className="product-link">Ask us about this <ArrowIcon /></span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
          <p className="catalogue-note">
            Product specifications, availability and current pricing are
            confirmed by our sales team when you enquire.
          </p>
        </div>
      </section>

      <section className="solutions-section section-space" id="solutions">
        <div className="page-shell">
          <Reveal>
            <SectionHeading eyebrow="BUILT AROUND YOUR NEEDS" title="One sun. Many ways forward.">
              Every project is different. Let’s find the right conversation and
              the right combination of products for yours.
            </SectionHeading>
          </Reveal>
          <div className="solution-grid">
            {solutions.map((solution, index) => (
              <Reveal key={solution.title} delay={index * 0.1}>
                <a className="solution-card" href="#contact">
                  <div className="solution-card-top">
                    <span className="solution-number">{solution.number}</span>
                    <span className="solution-icon" aria-hidden="true">
                      {solution.icon === "home" && (
                        <svg viewBox="0 0 32 32" fill="none">
                          <path d="m5 14 11-9 11 9v13H5V14Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                          <path d="M12 27v-8h8v8M4 14l12-10 12 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {solution.icon === "building" && (
                        <svg viewBox="0 0 32 32" fill="none">
                          <path d="M6 27V7l10-3v23m0-16 10-3v19M3 27h26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M10 10h2m-2 5h2m-2 5h2m8-5h2m-2 5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      )}
                      {solution.icon === "sun" && (
                        <svg viewBox="0 0 32 32" fill="none">
                          <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M16 3v4m0 18v4M3 16h4m18 0h4M6.8 6.8l2.9 2.9m12.6 12.6 2.9 2.9m0-18.4-2.9 2.9M9.7 22.3l-2.9 2.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      )}
                    </span>
                  </div>
                  <div className="solution-card-copy">
                    <h3>{solution.title}</h3>
                    <p>{solution.description}</p>
                    <span className="round-arrow"><ArrowIcon diagonal /></span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="approach-section section-space" id="about">
        <div className="page-shell approach-layout">
          <Reveal className="approach-image-wrap">
            <div
              className="approach-image"
              role="img"
              aria-label="Solar panels creating clean energy"
            />
            <div className="approach-image-label">
              <span className="label-mark">E.</span>
              <span>LOCAL KNOW-HOW.<br />FORWARD THINKING.</span>
            </div>
          </Reveal>
          <Reveal className="approach-copy" delay={0.12}>
            <SectionHeading eyebrow="A PARTNER IN YOUR CORNER" title="More than products. A clearer path to power.">
              From choosing the right capacity to finding the right partner,
              we make solar decisions easier to navigate.
            </SectionHeading>
            <ul className="approach-list">
              <li>
                <span>01</span>
                <p><strong>Guidance that starts with you</strong>We take time to understand your needs, usage and goals.</p>
              </li>
              <li>
                <span>02</span>
                <p><strong>Product details you can act on</strong>Get clear specifications and practical next steps for your project.</p>
              </li>
              <li>
                <span>03</span>
                <p><strong>Support beyond the first click</strong>Talk with our team about product questions, availability and after-sales support.</p>
              </li>
            </ul>
            <a className="text-link" href="#contact">
              Get to know your options <ArrowIcon />
            </a>
          </Reveal>
        </div>
      </section>

      <section className="partnership-section" id="partnership">
        <div className="partnership-orbit partnership-orbit-one" aria-hidden="true" />
        <div className="partnership-orbit partnership-orbit-two" aria-hidden="true" />
        <div className="page-shell partnership-content">
          <Reveal>
            <span className="eyebrow eyebrow-light">GROW WITH US</span>
            <h2>Let’s build a stronger<br />solar network together.</h2>
            <p>
              Are you an installer, electrical dealer or distributor? Let’s
              explore how we can help you serve more customers and grow your
              business.
            </p>
            <a className="button button-light" href="#contact">
              Start a partnership conversation <ArrowIcon />
            </a>
          </Reveal>
          <Reveal className="partnership-aside" delay={0.16}>
            <div className="partner-symbol" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <span>BETTER ENERGY<br />MOVES US ALL.</span>
          </Reveal>
        </div>
      </section>

      <section className="contact-section section-space" id="contact">
        <div className="page-shell contact-layout">
          <Reveal className="contact-copy">
            <SectionHeading eyebrow="LET’S TALK SOLAR" title="Tell us what you’re powering.">
              Share a few details and we’ll help you take the next step. Your
              enquiry opens in WhatsApp so you can send it directly to our team.
            </SectionHeading>
            <div className="contact-aside">
              <span className="contact-aside-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M20 11.5a7.8 7.8 0 0 1-8 7.5 8.6 8.6 0 0 1-3.7-.8L4 19l1.2-3.6A7.2 7.2 0 0 1 4 11.5 7.8 7.8 0 0 1 12 4a7.8 7.8 0 0 1 8 7.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M9 10.5c.6 1.5 1.5 2.4 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              <p><strong>Prefer a quick conversation?</strong><br />Send your enquiry through WhatsApp and our team can follow up.</p>
            </div>
          </Reveal>

          <Reveal className="quote-card" delay={0.1}>
            <form className="quote-form" onSubmit={handleQuoteSubmit}>
              <div className="form-heading">
                <span>REQUEST A QUOTE</span>
                <span className="form-step">01 — 06</span>
              </div>
              <div className="form-fields">
                <label>
                  Your name <span>*</span>
                  <input autoComplete="name" name="name" placeholder="e.g. Alex Okafor" required />
                </label>
                <label>
                  Phone / WhatsApp <span>*</span>
                  <input autoComplete="tel" name="phone" placeholder="+234" required type="tel" />
                </label>
                <label>
                  Your location <span>*</span>
                  <input autoComplete="address-level2" name="location" placeholder="City or state in Nigeria" required />
                </label>
                <label>
                  I am a... <span>*</span>
                  <select defaultValue="" name="customerType" required>
                    <option disabled value="">Choose one</option>
                    <option>Homeowner / end customer</option>
                    <option>Solar installer / technician</option>
                    <option>Electrical dealer</option>
                    <option>Distributor / partner</option>
                    <option>Business / project buyer</option>
                  </select>
                </label>
                <label className="field-wide">
                  What do you need? <span>*</span>
                  <textarea name="requirement" placeholder="Tell us about the products, capacity or project you have in mind..." required rows={3} />
                </label>
                <label className="field-wide">
                  Quantity <small>(optional)</small>
                  <input min="1" name="quantity" placeholder="How many units or systems?" type="number" />
                </label>
              </div>
              <button className="button button-primary form-submit" type="submit">
                Continue to WhatsApp <ArrowIcon />
              </button>
              <p className="form-privacy">
                By continuing, you choose to share these details with our sales
                team through WhatsApp.
              </p>
            </form>
          </Reveal>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-shell footer-main">
          <div className="footer-brand">
            <BrandMark />
            <p>Thoughtful solar products and energy solutions for a brighter Nigeria.</p>
          </div>
          <div className="footer-links">
            <span>EXPLORE</span>
            <a href="#products">Products</a>
            <a href="#solutions">Solutions</a>
            <a href="#partnership">Partnerships</a>
          </div>
          <div className="footer-links">
            <span>LET’S CONNECT</span>
            <a href="#contact">Request a quote</a>
            <a href="#contact">Talk to our team</a>
            <a href="#about">About Elhai</a>
          </div>
          <a className="footer-back-top" href="#top" aria-label="Back to top">
            <ArrowIcon diagonal />
          </a>
        </div>
        <div className="page-shell footer-bottom">
          <span>© {new Date().getFullYear()} Elhai Energy. All rights reserved.</span>
          <span>POWERING POSSIBILITY, TOGETHER.</span>
        </div>
      </footer>
    </main>
  );
}
