import Link from "next/link";
import type { Settings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/site";
import { BrandMark } from "./BrandMark";
import { ArrowIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { NewsletterForm } from "./NewsletterForm";

const SOCIAL: [keyof Settings, string][] = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["youtube", "YouTube"],
  ["x", "X"],
  ["tiktok", "TikTok"],
];

export function SiteFooter({ settings, categories }: { settings: Settings; categories: { slug: string; name: string }[] }) {
  const year = new Date().getFullYear();
  const socials = SOCIAL.filter(([k]) => settings[k]);
  const address = [settings.address, settings.city, settings.state].filter(Boolean).join(", ");
  return (
    <footer className="site-footer">
      <div className="page-shell footer-cta">
        <div>
          <h2>Product launches, promotions and solar know-how.</h2>
        </div>
        <NewsletterForm />
      </div>
      <div className="page-shell footer-main">
        <div className="footer-brand">
          <BrandMark name={settings.brand_name} />
          <p>{settings.tagline}</p>
          <ul className="footer-contact">
            {settings.phone && (
              <li>
                <PhoneIcon size={16} /> <a href={telLink(settings.phone)}>{settings.phone}</a>
              </li>
            )}
            {settings.whatsapp && (
              <li>
                <WhatsAppIcon size={16} />{" "}
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <MailIcon size={16} /> <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            )}
            {address && (
              <li>
                <PinIcon size={16} /> <span>{address}</span>
              </li>
            )}
          </ul>
        </div>
        <div className="footer-links">
          <span>SHOP</span>
          {categories.map((c) => (
            <Link key={c.slug} href={`/products/category/${c.slug}`}>
              {c.name}
            </Link>
          ))}
          <Link href="/products">All products</Link>
        </div>
        <div className="footer-links">
          <span>SOLUTIONS</span>
          <Link href="/solutions/homes">For homes</Link>
          <Link href="/solutions/business">Commercial & industrial</Link>
          <Link href="/solutions/mini-grid">Mini-grid & community</Link>
          <Link href="/tools/solar-calculator">Solar calculator</Link>
          <Link href="/projects">Projects</Link>
        </div>
        <div className="footer-links">
          <span>COMPANY</span>
          <Link href="/about">About us</Link>
          <Link href="/partners">Become a dealer</Link>
          <Link href="/dealers">Find a dealer</Link>
          <Link href="/blog">Blog & guides</Link>
          <Link href="/resources">Downloads</Link>
          <Link href="/faq">FAQs</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-links">
          <span>HELP</span>
          <Link href="/quote">Request a quote</Link>
          <Link href="/orders/track">Track an order</Link>
          <Link href="/faq#delivery">Delivery</Link>
          <Link href="/faq#warranty">Warranty</Link>
        </div>
      </div>
      <div className="footer-word" aria-hidden="true">
        <i />
        <span>{settings.brand_name.split(" ")[0]}</span>
      </div>
      <div className="page-shell footer-bottom">
        <span>
          © {year} {settings.legal_name || settings.brand_name}. All rights reserved.
        </span>
        <div className="footer-legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/cookies">Cookies</Link>
          <Link href="/newsletter/unsubscribe">Unsubscribe</Link>
          {socials.map(([k, label]) => (
            <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer me">
              {label}
            </a>
          ))}
        </div>
        <Link className="footer-back-top" href="#top" aria-label="Back to top">
          <ArrowIcon diagonal />
        </Link>
      </div>
    </footer>
  );
}
