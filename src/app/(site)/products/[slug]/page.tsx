import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGallery } from "@/components/ProductGallery";
import { ArrowIcon, CheckIcon, DownloadIcon, ShieldIcon, TruckIcon, WhatsAppIcon, ToolIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PriceTag, ProductCard, StockBadge } from "@/components/ProductCard";
import { getDownloads, getProductBySlug, getRelatedProducts, getSettings } from "@/lib/data";
import { APPLICATION_LABELS, formatBytes, formatKw, formatKwh } from "@/lib/format";
import { renderMarkdown, stripMarkdown } from "@/lib/markdown";
import { absoluteUrl, whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  const priceBit = p.showPrice && p.priceKobo ? ` Price: ₦${Math.round(p.priceKobo / 100).toLocaleString("en-NG")}.` : "";
  const description = `${p.summary}${priceBit} Delivery across Nigeria.`.slice(0, 300);
  return {
    title: `${p.name}${p.brand ? ` · ${p.brand}` : ""}`,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      type: "website",
      title: p.name,
      description,
      url: `/products/${p.slug}`,
      images: p.images[0] ? [{ url: absoluteUrl(p.images[0]), alt: p.name }] : undefined,
    },
  };
}

function priceValidUntil() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 30);
  return d.toISOString().slice(0, 10);
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [settings, related, downloads] = await Promise.all([
    getSettings(),
    getRelatedProducts(product),
    getDownloads({ productId: product.id }),
  ]);

  const purchasable = product.showPrice && product.priceKobo != null && product.stockStatus !== "out_of_stock";
  const cartLine = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    priceKobo: product.priceKobo ?? 0,
    category: product.categorySlug,
    image: product.images[0],
  };
  const keyFacts = [
    product.powerKw != null && ["Power", formatKw(product.powerKw)],
    product.capacityKwh != null && ["Capacity", formatKwh(product.capacityKwh)],
    product.voltage && ["Voltage", product.voltage],
    product.phase && ["Phase", product.phase],
    product.productType && ["Type", product.productType],
  ].filter(Boolean) as [string, string][];
  const waText = `Hello ${settings.brand_name}, I'm interested in the ${product.name}${product.sku ? ` (SKU ${product.sku})` : ""}. ${absoluteUrl(`/products/${product.slug}`)}`;
  const availability = {
    in_stock: "https://schema.org/InStock",
    low_stock: "https://schema.org/LimitedAvailability",
    out_of_stock: "https://schema.org/OutOfStock",
    preorder: "https://schema.org/PreOrder",
  }[product.stockStatus];
  const validUntil = priceValidUntil();

  return (
    <>
      <section className="product-hero">
        <div className="page-shell">
          <Breadcrumbs
            items={[
              { name: "Shop", href: "/products" },
              { name: product.categoryName, href: `/products/category/${product.categorySlug}` },
              { name: product.name },
            ]}
          />
          <div className="product-layout">
            <ProductGallery product={product} />
            <div className="product-buy">
              <span className="shop-card-cat">
                {product.categoryName}
                {product.brand ? ` · ${product.brand}` : ""}
                {product.model ? ` · ${product.model}` : ""}
              </span>
              <h1>{product.name}</h1>
              <p className="product-summary">{product.summary}</p>
              {keyFacts.length > 0 && (
                <dl className="key-facts">
                  {keyFacts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="buy-box">
                <div className="buy-box-price">
                  <PriceTag product={product} large />
                  <StockBadge status={product.stockStatus} />
                </div>
                {purchasable ? (
                  <AddToCart product={cartLine} />
                ) : (
                  <Link href={`/quote?product=${encodeURIComponent(product.name)}`} className="button button-primary button-block">
                    {product.stockStatus === "out_of_stock" ? "Request when available" : "Request current price"} <ArrowIcon />
                  </Link>
                )}
                {settings.whatsapp && (
                  <a className="button button-whatsapp button-block" href={whatsappLink(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon size={20} /> Ask about this on WhatsApp
                  </a>
                )}
                <Link href={`/quote?product=${encodeURIComponent(product.name)}`} className="text-link">
                  Need bulk, dealer or project pricing? <ArrowIcon />
                </Link>
              </div>
              {product.highlights.length > 0 && (
                <ul className="highlights">
                  {product.highlights.map((h) => (
                    <li key={h}>
                      <CheckIcon size={16} /> {h}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="assurances">
                <li>
                  <TruckIcon size={20} />
                  <span>
                    <strong>Nationwide delivery</strong>
                    {settings.delivery_note}
                  </span>
                </li>
                <li>
                  <ShieldIcon size={20} />
                  <span>
                    <strong>Warranty</strong>
                    {product.warranty || "Confirm with our sales team."}
                  </span>
                </li>
                <li>
                  <ToolIcon size={20} />
                  <span>
                    <strong>Installation support</strong>
                    We connect you with an authorised installer near you.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight product-details">
        <div className="page-shell product-details-grid">
          <div>
            <h2>Overview</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(product.description) }} />
            {product.applications.length > 0 && (
              <>
                <h3>Suited for</h3>
                <div className="chip-row">
                  {product.applications.map((a) => (
                    <Link key={a} className="chip" href={`/products?application=${a}`}>
                      {APPLICATION_LABELS[a] ?? a}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
          <div>
            <h2>Specifications</h2>
            {product.specs.length > 0 ? (
              <table className="spec-table">
                <tbody>
                  {product.sku && (
                    <tr>
                      <th scope="row">SKU</th>
                      <td>{product.sku}</td>
                    </tr>
                  )}
                  {product.specs.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Full specifications are available on request.</p>
            )}
            {(downloads.length > 0 || product.datasheetUrl) && (
              <div className="doc-list">
                <h3>Downloads</h3>
                {product.datasheetUrl && (
                  <a href={product.datasheetUrl} target="_blank" rel="noopener noreferrer">
                    <DownloadIcon /> Datasheet
                  </a>
                )}
                {downloads.map((d) => (
                  <a key={d.id} href={d.url} target="_blank" rel="noopener noreferrer">
                    <DownloadIcon /> {d.title} {d.sizeBytes ? <small>{formatBytes(d.sizeBytes)}</small> : null}
                  </a>
                ))}
              </div>
            )}
            <p className="spec-note">
              Specifications are provided for guidance and may change. Confirm critical values with our team before
              installation.
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-tight">
          <div className="page-shell">
            <div className="products-intro">
              <div className="section-heading">
                <span className="eyebrow">COMPLETE THE SYSTEM</span>
                <h2>You may also need</h2>
              </div>
            </div>
            <div className="shop-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {purchasable && (
        <div className="mobile-buy-bar">
          <PriceTag product={product} />
          <AddToCart product={cartLine} compact />
        </div>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: stripMarkdown(product.summary + " " + product.description).slice(0, 500),
          sku: product.sku || `ELH-${product.id}`,
          mpn: product.model || undefined,
          brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
          category: product.categoryName,
          image: product.images.length ? product.images.map((i) => absoluteUrl(i)) : [absoluteUrl("/opengraph-image")],
          url: absoluteUrl(`/products/${product.slug}`),
          additionalProperty: product.specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
          offers:
            product.showPrice && product.priceKobo
              ? {
                  "@type": "Offer",
                  url: absoluteUrl(`/products/${product.slug}`),
                  priceCurrency: "NGN",
                  price: (product.priceKobo / 100).toFixed(2),
                  priceValidUntil: validUntil,
                  availability,
                  itemCondition: "https://schema.org/NewCondition",
                  seller: { "@type": "Organization", name: settings.brand_name },
                  areaServed: "NG",
                }
              : undefined,
        }}
      />
    </>
  );
}
