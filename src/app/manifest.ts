import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Elhai Enterprise",
    short_name: "Elhai Enterprise",
    description: "Solar inverters, lithium batteries, panels and energy storage for Nigeria.",
    start_url: "/",
    display: "standalone",
    background_color: "#06120d",
    theme_color: "#06120d",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
