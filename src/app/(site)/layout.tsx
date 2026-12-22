import { after } from "next/server";
import { CartProvider } from "@/components/cart";
import { CartToast } from "@/components/CartToast";
import { ConsentAndAnalytics } from "@/components/ConsentAndAnalytics";
import { JsonLd } from "@/components/JsonLd";
import { PageTransition } from "@/components/motion/PageTransition";
import { SiteEffects } from "@/components/motion/SiteEffects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getCategories, getSettings } from "@/lib/data";
import { absoluteUrl, SITE_URL } from "@/lib/site";
import { releaseStaleStock } from "@/lib/stock";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  after(() => releaseStaleStock().catch((error) => console.error("[stock] release failed", error)));
  const sameAs = ["facebook", "instagram", "linkedin", "youtube", "x", "tiktok"]
    .map((k) => settings[k as keyof typeof settings])
    .filter(Boolean);

  return (
    <CartProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div id="top" />
      <SiteHeader
        brandName={settings.brand_name}
        announcement={settings.announcement}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, description: c.description }))}
      />
      <main id="main" className="site-main">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter settings={settings} categories={categories} />
      <WhatsAppFloat number={settings.whatsapp} brand={settings.brand_name} />
      <CartToast />
      <SiteEffects />
      <noscript>
        <style>{".reveal,.rise-word>*,.explorer-item{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <ConsentAndAnalytics />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": ["Organization", "Store"],
              "@id": `${SITE_URL}/#organization`,
              name: settings.brand_name,
              legalName: settings.legal_name || undefined,
              url: SITE_URL,
              logo: absoluteUrl("/brand/icon-512.png"),
              description: settings.tagline,
              telephone: settings.phone || undefined,
              email: settings.email || undefined,
              areaServed: { "@type": "Country", name: "Nigeria" },
              currenciesAccepted: "NGN",
              paymentAccepted: "Bank transfer, Card",
              openingHours: settings.opening_hours || undefined,
              address: settings.address
                ? {
                    "@type": "PostalAddress",
                    streetAddress: settings.address,
                    addressLocality: settings.city || undefined,
                    addressRegion: settings.state || undefined,
                    addressCountry: "NG",
                  }
                : { "@type": "PostalAddress", addressCountry: "NG" },
              sameAs: sameAs.length ? sameAs : undefined,
              contactPoint: settings.phone
                ? [{ "@type": "ContactPoint", telephone: settings.phone, contactType: "sales", areaServed: "NG", availableLanguage: ["English"] }]
                : undefined,
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: settings.brand_name,
              publisher: { "@id": `${SITE_URL}/#organization` },
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/products?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }}
      />
    </CartProvider>
  );
}
