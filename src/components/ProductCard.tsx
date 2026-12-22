import Link from "next/link";
import { ViewTransition } from "react";
import type { Product } from "@/lib/data";
import { formatNaira, STOCK_LABELS } from "@/lib/format";
import { AddToCart } from "./AddToCart";
import { ArrowIcon } from "./icons";
import { ProductArt, productArtLabels } from "./ProductArt";

export function ProductImage({ product, className, priority }: { product: Product; className?: string; priority?: boolean }) {
  const img = product.images[0];
  if (img) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={img}
        alt={product.name}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        width={800}
        height={640}
      />
    );
  }
  const { label, sublabel } = productArtLabels(product);
  return <ProductArt category={product.categorySlug} kind={product.productType} label={label} sublabel={sublabel} className={className} title={product.name} />;
}

export function PriceTag({ product, large }: { product: Product; large?: boolean }) {
  if (!product.showPrice || product.priceKobo == null) {
    return <span className={`price price-request${large ? " price-large" : ""}`}>Price on request</span>;
  }
  const save =
    product.comparePriceKobo && product.comparePriceKobo > product.priceKobo
      ? Math.round((1 - product.priceKobo / product.comparePriceKobo) * 100)
      : 0;
  return (
    <span className={`price${large ? " price-large" : ""}`}>
      <strong>{formatNaira(product.priceKobo)}</strong>
      {save > 0 && (
        <>
          <s>{formatNaira(product.comparePriceKobo)}</s>
          <em>Save {save}%</em>
        </>
      )}
    </span>
  );
}

export function StockBadge({ status }: { status: Product["stockStatus"] }) {
  return <span className={`stock-badge stock-${status}`}>{STOCK_LABELS[status]}</span>;
}

/** `morph` makes the picture grow into the product page. Use it once per product on a page. */
export function ProductCard({ product, morph = true }: { product: Product; morph?: boolean }) {
  const purchasable = product.showPrice && product.priceKobo != null && product.stockStatus !== "out_of_stock";
  return (
    <article className="shop-card">
      <Link href={`/products/${product.slug}`} className="shop-card-media" tabIndex={-1} aria-hidden="true">
        <ViewTransition name={morph ? `product-${product.id}` : undefined} share="morph" default="none">
          <div className="shop-card-picture">
            <ProductImage product={product} />
          </div>
        </ViewTransition>
        <StockBadge status={product.stockStatus} />
      </Link>
      <div className="shop-card-body">
        <span className="shop-card-cat">{product.categoryName}{product.brand ? ` · ${product.brand}` : ""}</span>
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p>{product.summary}</p>
        <div className="shop-card-foot">
          <PriceTag product={product} />
          {purchasable ? (
            <AddToCart
              compact
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                priceKobo: product.priceKobo!,
                category: product.categorySlug,
                image: product.images[0],
              }}
            />
          ) : (
            <Link href={`/quote?product=${encodeURIComponent(product.name)}`} className="icon-button" aria-label={`Request a quote for ${product.name}`}>
              <ArrowIcon diagonal />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
