export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Digits-only phone for wa.me links. Converts local 0XXXXXXXXXX numbers to 234XXXXXXXXXX. */
export function waNumber(phone: string) {
  let d = (phone || "").replace(/\D/g, "");
  if (d.startsWith("0") && d.length === 11) d = "234" + d.slice(1);
  if (/^2340\d{10}$/.test(d)) d = "234" + d.slice(4); // typed as +234 0803…
  return d;
}

export function whatsappLink(phone: string, text?: string) {
  const n = waNumber(phone);
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${n}${q}`;
}

export function telLink(phone: string) {
  return `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
}
