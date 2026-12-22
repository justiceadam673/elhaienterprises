import { ImageResponse } from "next/og";
import { OgMark } from "@/components/OgMark";
import { getProductBySlug } from "@/lib/data";
import { formatNaira } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Product from Elhai Enterprise";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  const name = p?.name ?? "Solar products for Nigeria";
  const price = p?.showPrice && p.priceKobo ? formatNaira(p.priceKobo) : "Price on request";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(160deg,#04100f 0%,#0c3b2a 62%,#c97a1c 130%)", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, letterSpacing: 6, color: "#fff", fontWeight: 800 }}>
          <OgMark />
          ELHAI ENTERPRISE
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 28, color: "#cfe3d3" }}>{p?.categoryName ?? "Shop"}</div>
          <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>{name}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#ffc233" }}>{price}</div>
          <div style={{ fontSize: 26, color: "#cfe3d3" }}>Delivery across Nigeria</div>
        </div>
      </div>
    ),
    size,
  );
}
