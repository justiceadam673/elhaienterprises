const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

export function formatNaira(kobo: number | null | undefined): string {
  if (kobo == null) return "";
  return naira.format(Math.round(kobo / 100)).replace("NGN", "₦").replace(/\s/g, "");
}

export function formatDate(value: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  const d = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-NG", { ...opts, timeZone: "Africa/Lagos" }).format(d);
}

export function formatKw(kw: number | null) {
  if (kw == null) return "";
  return kw < 1 ? `${Math.round(kw * 1000)}W` : `${+kw.toFixed(2)}kW`;
}

export function formatKwh(kwh: number | null) {
  return kwh == null ? "" : `${+kwh.toFixed(3)}kWh`;
}

export function formatBytes(n: number | null) {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export const STOCK_LABELS: Record<string, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
  preorder: "Available to order",
};

export const APPLICATION_LABELS: Record<string, string> = {
  residential: "Homes",
  commercial: "Commercial & industrial",
  "mini-grid": "Mini-grid & community",
};
