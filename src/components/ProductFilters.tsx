"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { APPLICATION_LABELS } from "@/lib/format";
import { CloseIcon, FilterIcon, SearchIcon } from "./icons";

export const POWER_BUCKETS = [
  { v: "0-4", l: "Up to 4kW" },
  { v: "4-7", l: "4–7kW" },
  { v: "7-15", l: "7–15kW" },
  { v: "15-", l: "15kW and above" },
];
export const CAPACITY_BUCKETS = [
  { v: "0-6", l: "Up to 6kWh" },
  { v: "6-12", l: "6–12kWh" },
  { v: "12-", l: "12kWh and above" },
];

interface Props {
  categories: { slug: string; name: string; productCount?: number }[];
  activeCategory?: string;
  types: string[];
  voltages: string[];
}

export function ProductFilters({ categories, activeCategory, types, voltages }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  function set(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  }

  const showPower = !activeCategory || ["inverters", "energy-storage-systems", "solar-panels"].includes(activeCategory);
  const showCapacity = !activeCategory || ["lithium-batteries", "energy-storage-systems"].includes(activeCategory);
  const activeCount = ["q", "type", "voltage", "application", "power", "capacity", "stock"].filter((k) => params.get(k)).length;

  return (
    <>
      <div className="catalog-toolbar">
        <form
          className="catalog-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            set("q", String(new FormData(e.currentTarget).get("q") || "").trim() || null);
          }}
        >
          <SearchIcon />
          <input name="q" defaultValue={params.get("q") ?? ""} placeholder="Search by name, capacity, voltage…" aria-label="Search products" key={params.get("q") ?? ""} />
        </form>
        <button type="button" className="button button-quiet filter-toggle" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="catalog-filters">
          <FilterIcon /> Filters{activeCount ? ` (${activeCount})` : ""}
        </button>
        <label className="catalog-sort">
          <span>Sort</span>
          <select value={params.get("sort") ?? "featured"} onChange={(e) => set("sort", e.target.value === "featured" ? null : e.target.value)}>
            <option value="featured">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="power">Power rating</option>
            <option value="capacity">Battery capacity</option>
            <option value="newest">Newest</option>
          </select>
        </label>
      </div>

      <aside id="catalog-filters" className={`catalog-filters${open ? " is-open" : ""}${pending ? " is-pending" : ""}`} aria-label="Product filters">
        <div className="filters-head">
          <strong>Filters</strong>
          <button type="button" className="nav-icon" onClick={() => setOpen(false)} aria-label="Close filters">
            <CloseIcon />
          </button>
        </div>
        <div className="filter-group">
          <h3>Category</h3>
          <Link href="/products" className={!activeCategory ? "is-active" : undefined} onClick={() => setOpen(false)}>
            All products
          </Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/products/category/${c.slug}`} className={activeCategory === c.slug ? "is-active" : undefined} onClick={() => setOpen(false)}>
              {c.name} {c.productCount != null && <small>{c.productCount}</small>}
            </Link>
          ))}
        </div>
        <FilterRadio label="Application" name="application" value={params.get("application")} options={Object.entries(APPLICATION_LABELS).map(([v, l]) => ({ v, l }))} onChange={set} />
        {showPower && <FilterRadio label="Power rating" name="power" value={params.get("power")} options={POWER_BUCKETS} onChange={set} />}
        {showCapacity && <FilterRadio label="Battery capacity" name="capacity" value={params.get("capacity")} options={CAPACITY_BUCKETS} onChange={set} />}
        {types.length > 1 && <FilterRadio label="Type" name="type" value={params.get("type")} options={types.map((t) => ({ v: t, l: t }))} onChange={set} />}
        {voltages.length > 1 && <FilterRadio label="System voltage" name="voltage" value={params.get("voltage")} options={voltages.map((t) => ({ v: t, l: t }))} onChange={set} />}
        <div className="filter-group">
          <label className="filter-check">
            <input type="checkbox" checked={params.get("stock") === "1"} onChange={(e) => set("stock", e.target.checked ? "1" : null)} /> In stock only
          </label>
        </div>
        {activeCount > 0 && (
          <button type="button" className="text-link" onClick={() => start(() => router.replace(pathname, { scroll: false }))}>
            Clear all filters
          </button>
        )}
        <button type="button" className="button button-primary filters-apply" onClick={() => setOpen(false)}>
          Show results
        </button>
      </aside>
      {open && <div className="filters-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
    </>
  );
}

function FilterRadio({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string | null;
  options: { v: string; l: string }[];
  onChange: (k: string, v: string | null) => void;
}) {
  return (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.v} className="filter-check">
          <input type="radio" name={name} checked={value === o.v} onChange={() => onChange(name, o.v)} />
          {o.l}
        </label>
      ))}
      {value && (
        <button type="button" className="filter-clear" onClick={() => onChange(name, null)}>
          Any
        </button>
      )}
    </fieldset>
  );
}
