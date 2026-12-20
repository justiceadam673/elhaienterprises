import Link from "next/link";
import { Suspense } from "react";
import { getCategories, getFilterFacets, getProducts, type ProductFilters as Filters } from "@/lib/data";
import { ArrowIcon } from "./icons";
import { ProductCard } from "./ProductCard";
import { ProductFilters } from "./ProductFilters";

export type CatalogSearch = Record<string, string | string[] | undefined>;

function range(v: string | undefined): [number | undefined, number | undefined] {
  if (!v) return [undefined, undefined];
  const [a, b] = v.split("-");
  return [a ? Number(a) : undefined, b ? Number(b) : undefined];
}

export function filtersFrom(sp: CatalogSearch, category?: string): Filters {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const [minPower, maxPower] = range(s("power"));
  const [minCapacity, maxCapacity] = range(s("capacity"));
  const sort = s("sort") as Filters["sort"];
  return {
    category,
    q: s("q")?.slice(0, 80),
    type: s("type"),
    voltage: s("voltage"),
    application: s("application"),
    minPower,
    maxPower: maxPower != null ? maxPower - 0.001 : undefined,
    minCapacity,
    maxCapacity: maxCapacity != null ? maxCapacity - 0.001 : undefined,
    inStock: s("stock") === "1",
    sort: ["featured", "price-asc", "price-desc", "power", "capacity", "newest"].includes(sort ?? "") ? sort : "featured",
  };
}

export async function Catalog({ searchParams, category }: { searchParams: CatalogSearch; category?: string }) {
  const filters = filtersFrom(searchParams, category);
  const [products, categories, facets] = await Promise.all([getProducts(filters), getCategories(), getFilterFacets(category)]);
  return (
    <div className="catalog-layout">
      <Suspense>
        <ProductFilters categories={categories} activeCategory={category} types={facets.types} voltages={facets.voltages} />
      </Suspense>
      <div className="catalog-results">
        <p className="catalog-count" aria-live="polite">
          {products.length} product{products.length === 1 ? "" : "s"}
          {filters.q ? (
            <>
              {" "}
              for “<strong>{filters.q}</strong>”
            </>
          ) : null}
        </p>
        {products.length ? (
          <div className="shop-grid shop-grid-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>No products match those filters.</h2>
            <p>Try removing a filter, or tell us what you need. We supply more than we list online.</p>
            <div className="hero-actions">
              <Link href={category ? `/products/category/${category}` : "/products"} className="button button-quiet">
                Clear filters
              </Link>
              <Link href={`/quote${filters.q ? `?product=${encodeURIComponent(filters.q)}` : ""}`} className="button button-primary">
                Request it <ArrowIcon />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
