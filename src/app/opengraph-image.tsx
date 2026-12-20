import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Elhai Energy: solar inverters, lithium batteries and energy storage for Nigeria";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(135deg,#173c2c 0%,#2e694d 100%)", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, letterSpacing: 6, color: "#d3ef76", fontWeight: 800 }}>
          <div style={{ width: 46, height: 46, borderRadius: 46, border: "4px solid #d3ef76", display: "flex" }} />
          ELHAI ENERGY
        </div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, maxWidth: 1000, display: "flex" }}>Power your world forward.</div>
        <div style={{ fontSize: 30, color: "#cfe3d3", display: "flex" }}>Solar inverters · Lithium batteries · Solar panels · Energy storage</div>
      </div>
    ),
    size,
  );
}
