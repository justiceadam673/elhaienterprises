import type { Metadata } from "next";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Cookie Notice", description: "How this website uses cookies and how to control them.", alternates: { canonical: "/cookies" } };

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Notice" updated="20 December 2026">
      <h2>Essential storage</h2>
      <p>
        We use your browser&apos;s local storage to remember the contents of your cart and your cookie choice. Administrators
        signing in to the site use a secure session cookie. These are needed for the site to work and are always on.
      </p>
      <h2>Analytics and advertising cookies</h2>
      <p>
        If you accept, we use Google Analytics to understand how visitors use the site, and may use the Meta Pixel to measure
        our advertising. These load only after you click &quot;Accept&quot; and are never set if you decline.
      </p>
      <h2>Changing your choice</h2>
      <p>You can change your choice at any time.</p>
      <CookieSettingsButton />
    </LegalPage>
  );
}
