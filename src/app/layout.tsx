import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import "../styles/site.css";
import "../styles/motion.css";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "Buy solar inverters, LiFePO4 lithium batteries, solar panels and complete energy-storage systems in Nigeria. Clear specs, honest advice, nationwide delivery and a growing dealer and installer network.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Elhai Enterprise | Solar Inverters, Lithium Batteries & Solar Panels in Nigeria",
    template: "%s | Elhai Enterprise",
  },
  description: DESCRIPTION,
  applicationName: "Elhai Enterprise",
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
    siteName: "Elhai Enterprise",
    url: "/",
    title: "Elhai Enterprise | Solar & Energy Storage for Nigeria",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Elhai Enterprise | Solar & Energy Storage for Nigeria", description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  formatDetection: { telephone: true },
  category: "Energy",
};

export const viewport: Viewport = {
  themeColor: "#06120d",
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
