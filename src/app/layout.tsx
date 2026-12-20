import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import "./globals.css";
import "../styles/site.css";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "Buy solar inverters, LiFePO4 lithium batteries, solar panels and complete energy-storage systems in Nigeria. Clear specs, honest advice, nationwide delivery and a growing dealer and installer network.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Elhai Energy | Solar Inverters, Lithium Batteries & Solar Panels in Nigeria",
    template: "%s | Elhai Energy",
  },
  description: DESCRIPTION,
  applicationName: "Elhai Energy",
  keywords: [
    "solar inverter Nigeria",
    "lithium battery Nigeria",
    "hybrid inverter Nigeria",
    "solar panels Nigeria",
    "solar battery storage",
    "off-grid inverter",
    "10kWh lithium battery",
    "14.336kWh lithium battery",
    "commercial energy storage Nigeria",
    "solar distributors in Nigeria",
    "solar installer dealer partnership",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "Elhai Energy",
    url: "/",
    title: "Elhai Energy | Solar & Energy Storage for Nigeria",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Elhai Energy | Solar & Energy Storage for Nigeria", description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  formatDetection: { telephone: true },
  category: "Energy",
};

export const viewport: Viewport = {
  themeColor: "#173c2c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
