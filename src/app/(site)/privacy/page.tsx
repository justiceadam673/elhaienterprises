import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy Policy", description: "How we collect, use and protect your personal data.", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  const company = s.legal_name || s.brand_name;
  const contact = s.email || "our published contact email";
  return (
    <LegalPage title="Privacy Policy" updated="20 December 2026">
      <p>
        This policy explains how {company} (&quot;we&quot;, &quot;us&quot;) collects and uses personal data when you use this website,
        request a quote, place an order or contact us. We process personal data in line with the Nigeria Data Protection Act
        2023 (NDPA) and guidance from the Nigeria Data Protection Commission (NDPC).
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Contact details you give us: name, phone/WhatsApp number, email, business name, state, city and delivery address.</li>
        <li>Project information: the products or system you need, quantities, messages and any load list or brief you upload.</li>
        <li>Order information: items ordered, amounts and payment status. We do not store card details. Card payments are processed by Paystack.</li>
        <li>Usage data: if you accept analytics cookies, anonymised information about pages visited and how the site is used.</li>
      </ul>
      <h2>Why we use it</h2>
      <ul>
        <li>To respond to enquiries, prepare quotes, process and deliver orders and provide after-sales and warranty support (contract and steps prior to a contract).</li>
        <li>To review dealer and installer applications (legitimate interest).</li>
        <li>To send product updates and offers if you subscribe. You can <Link href="/newsletter/unsubscribe">unsubscribe</Link> at any time (consent).</li>
        <li>To improve our website and services (consent, for analytics cookies).</li>
        <li>To meet legal, tax and accounting obligations (legal obligation).</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>
        We share data only where needed: with authorised installers or dealers when you ask for installation support, delivery
        partners, our payment processor, email and hosting providers, and authorities where required by law. We do not sell your
        personal data.
      </p>
      <h2>How long we keep it</h2>
      <p>
        Enquiries are kept for up to 24 months after our last contact. Order and invoice records are kept for as long as tax and
        accounting law requires. Newsletter subscriptions are kept until you unsubscribe.
      </p>
      <h2>Your rights</h2>
      <p>
        You can ask to access, correct or delete your personal data, object to or restrict processing, withdraw consent and
        request a copy of your data. Contact us at {contact}. You may also complain to the Nigeria Data Protection Commission.
      </p>
      <h2>Security</h2>
      <p>
        We use HTTPS encryption, access controls, two-factor authentication for administrators, activity logs and regular
        backups to protect your data.
      </p>
      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows when it was last changed.</p>
    </LegalPage>
  );
}
