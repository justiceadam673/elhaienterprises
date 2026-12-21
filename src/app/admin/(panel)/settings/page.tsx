import { Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { paystackEnabled } from "@/lib/commerce";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { saveSettings } from "../../actions";

export const metadata = { title: "Site settings" };

export default async function AdminSettings({ searchParams }: PageProps<"/admin/settings">) {
  await requireUser("admin");
  const sp = await searchParams;
  const s = await getSettings();
  const env: [string, boolean, string][] = [
    ["NEXT_PUBLIC_SITE_URL", !SITE_URL.includes("localhost"), SITE_URL],
    ["RESEND_API_KEY + MAIL_FROM", Boolean(process.env.RESEND_API_KEY), "Sends lead and order emails"],
    ["SALES_EMAIL", Boolean(process.env.SALES_EMAIL), "Extra address that receives every lead"],
    ["PAYSTACK_SECRET_KEY", paystackEnabled(), "Card / bank / USSD payments at checkout"],
    ["NEXT_PUBLIC_GA_ID", Boolean(process.env.NEXT_PUBLIC_GA_ID), "Google Analytics 4"],
    ["NEXT_PUBLIC_META_PIXEL_ID", Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID), "Meta (Facebook/Instagram) ads tracking"],
    ["GOOGLE_SITE_VERIFICATION", Boolean(process.env.GOOGLE_SITE_VERIFICATION), "Google Search Console ownership"],
    ["CRON_SECRET", Boolean(process.env.CRON_SECRET), "Daily database backup to your private file storage"],
    ["SESSION_SECRET", Boolean(process.env.SESSION_SECRET), "Optional: otherwise a secret is generated and stored in the database"],
  ];
  const text = (key: keyof typeof s, label: string, hint?: string, wide?: boolean, placeholder?: string) => (
    <Field label={label} hint={hint} wide={wide}>
      <input name={key} defaultValue={s[key]} placeholder={placeholder} />
    </Field>
  );
  return (
    <>
      <PageHead title="Site settings" sub="Contact details, payment details and social links used across the website." />
      <Flash sp={sp} />
      <form action={saveSettings} className="a-form">
        <section className="a-card">
          <h2>Business</h2>
          <div className="a-fields">
            {text("brand_name", "Brand name")}
            {text("legal_name", "Registered business name", "Shown in the footer and legal pages")}
            {text("tagline", "Tagline", "Used in the footer and search results", true)}
            {text("announcement", "Top announcement bar", "Leave empty to hide", true)}
          </div>
        </section>
        <section className="a-card">
          <h2>Contact</h2>
          <div className="a-fields">
            {text("phone", "Phone", undefined, false, "+234 …")}
            {text("whatsapp", "WhatsApp Business number", "Powers every WhatsApp button", false, "+234 …")}
            {text("email", "Public email")}
            {text("sales_email", "Sales notification emails", "Comma-separated. Receives every lead and order")}
            {text("address", "Street address", undefined, true)}
            {text("city", "City")}
            {text("state", "State")}
            {text("opening_hours", "Opening hours")}
          </div>
        </section>
        <section className="a-card">
          <h2>Payments &amp; delivery</h2>
          <div className="a-fields">
            {text("bank_name", "Bank name")}
            {text("bank_account_name", "Account name", "Must be the company account")}
            {text("bank_account_number", "Account number")}
            {text("stock_hold_days", "Days to hold stock for unpaid orders", "Then the items go back on sale. The order stays open. 0 = hold until cancelled")}
            {text("delivery_note", "Delivery note", "Shown in the cart, checkout and product pages", true)}
          </div>
        </section>
        <section className="a-card">
          <h2>Social media</h2>
          <p className="a-muted">Official business accounts only. Full https:// links.</p>
          <div className="a-fields">
            {text("facebook", "Facebook")}
            {text("instagram", "Instagram")}
            {text("linkedin", "LinkedIn")}
            {text("youtube", "YouTube")}
            {text("x", "X (Twitter)")}
            {text("tiktok", "TikTok")}
          </div>
        </section>
        <div className="a-sticky-actions">
          <button className="a-btn a-btn-primary">Save settings</button>
        </div>
      </form>
      <section className="a-card" id="integrations">
        <h2>Integrations (set on the server)</h2>
        <p className="a-muted">These are set as environment variables by whoever hosts the site. See the README for step-by-step instructions.</p>
        <ul className="a-checklist">
          {env.map(([k, ok, note]) => (
            <li key={k} className={ok ? "is-done" : undefined}>
              <span>{ok ? "✓" : "○"}</span>
              <code>{k}</code> {note}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
