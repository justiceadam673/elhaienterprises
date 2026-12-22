import Link from "next/link";
import type { Category } from "@/lib/data";
import { formatKw, formatKwh, formatNaira } from "@/lib/format";
import { ArrowIcon } from "../icons";
import { ProductArt } from "../ProductArt";

const span = (min: number | null, max: number | null, format: (n: number | null) => string) =>
  min == null || max == null ? "" : min === max ? format(min) : `${format(min)} to ${format(max)}`;

/** Tilted panels, one per category, that open as you point at them. Sizes, counts and prices come from the catalogue. */
export function RangePanels({ categories }: { categories: Category[] }) {
  return (
    <div className="range">
      {categories.map((c) => {
        const size = c.slug === "lithium-batteries" ? span(c.minCapacityKwh, c.maxCapacityKwh, formatKwh) : span(c.minPowerKw, c.maxPowerKw, formatKw);
        return (
          <Link key={c.slug} href={`/products/category/${c.slug}`} className="range-panel">
            <span className="range-inner">
              <ProductArt bare category={c.slug} className="range-art" title={c.name} />
              <span className="range-copy">
                <strong>{c.name}</strong>
                {size && <span className="range-size">{size}</span>}
                <span className="range-more">
                  <span>{c.description}</span>
                  <span className="range-foot">
                    {c.productCount} product{c.productCount === 1 ? "" : "s"}
                    {c.fromKobo != null && `, from ${formatNaira(c.fromKobo)}`}
                    <ArrowIcon />
                  </span>
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
