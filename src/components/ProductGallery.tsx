"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";
import { ProductArt, productArtLabels } from "./ProductArt";

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const images = product.images;
  const { label, sublabel } = productArtLabels(product);
  return (
    <div className="gallery">
      <div className="gallery-main">
        {images.length ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[active]} alt={`${product.name}, image ${active + 1} of ${images.length}`} fetchPriority="high" width={900} height={720} />
        ) : (
          <ProductArt category={product.categorySlug} kind={product.productType} label={label} sublabel={sublabel} title={product.name} />
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs" role="tablist" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}`}
              className={i === active ? "is-active" : undefined}
              onClick={() => setActive(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" width={120} height={96} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
