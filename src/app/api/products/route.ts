import { getProducts, getProductsByIds } from "@/lib/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = (url.searchParams.get("ids") || "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 60);
  const products = ids.length
    ? await getProductsByIds(ids)
    : await getProducts({ category: url.searchParams.get("category") || undefined, q: url.searchParams.get("q") || undefined });
  return Response.json(
    {
      products: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.categorySlug,
        summary: p.summary,
        priceKobo: p.showPrice ? p.priceKobo : null,
        stockStatus: p.stockStatus,
        stockQty: p.stockQty,
        powerKw: p.powerKw,
        capacityKwh: p.capacityKwh,
        voltage: p.voltage,
        image: p.images[0] ?? null,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
