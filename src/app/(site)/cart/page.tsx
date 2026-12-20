import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PageHero } from "@/components/PageHero";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Your cart", robots: { index: false, follow: true } };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero title="Your cart" crumbs={[{ name: "Cart" }]} />
      <section className="section-tight">
        <div className="page-shell">
          <CartView deliveryNote={settings.delivery_note} />
        </div>
      </section>
    </>
  );
}
