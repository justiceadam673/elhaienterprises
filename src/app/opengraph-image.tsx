import { ImageResponse } from "next/og";
import { OgMark } from "@/components/OgMark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Elhai Enterprise: solar inverters, lithium batteries and energy storage for Nigeria";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(160deg,#04100f 0%,#0c3b2a 62%,#c97a1c 130%)", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, letterSpacing: 6, color: "#fff", fontWeight: 800 }}>
          <OgMark />
          ELHAI ENTERPRISE
        </div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, maxWidth: 1000, display: "flex" }}>Power your world forward.</div>
        <div style={{ fontSize: 30, color: "#cfe3d3", display: "flex" }}>Solar inverters · Lithium batteries · Solar panels · Energy storage</div>
      </div>
    ),
    size,
  );
}
