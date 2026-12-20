import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { PageHero } from "@/components/PageHero";
import { paystackEnabled } from "@/lib/commerce";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero title="Checkout" crumbs={[{ name: "Cart", href: "/cart" }, { name: "Checkout" }]} />
      <section className="section-tight">
        <div className="page-shell">
          <CheckoutForm paystack={paystackEnabled()} deliveryNote={settings.delivery_note} hasBank={Boolean(settings.bank_account_number)} />
        </div>
      </section>
    </>
  );
}
