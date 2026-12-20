import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Terms and Conditions", description: "Terms for using this website and buying from us.", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const s = await getSettings();
  const company = s.legal_name || s.brand_name;
  return (
    <LegalPage title="Terms and Conditions" updated="20 December 2026">
      <p>These terms apply when you use this website or buy products from {company}. By placing an order you agree to them.</p>
      <h2>Product information</h2>
      <p>
        We work to keep specifications, images and availability accurate. Specifications are for guidance and may change by
        manufacturer revision. Please confirm critical values with our team before installation.
      </p>
      <h2>Prices</h2>
      <p>
        Prices are in Nigerian naira (NGN). Prices for some items can change with exchange rates and supply. The price
        confirmed in your order is the price you pay for those items. Delivery costs are confirmed separately before dispatch.
        Items marked &quot;price on request&quot; are quoted individually.
      </p>
      <h2>Orders and acceptance</h2>
      <p>
        Placing an order is an offer to buy. We accept it when we confirm availability and delivery with you. If an item is
        unavailable or was mispriced, we will contact you and you can change or cancel the order with a full refund of any
        amount paid for that item.
      </p>
      <h2>Payment</h2>
      <p>
        Pay by bank transfer to our company account using your order number as the reference, or online through Paystack where
        available. We will never ask you to pay into a personal account. Goods are released once payment is confirmed.
      </p>
      <h2>Delivery and risk</h2>
      <p>
        We deliver across Nigeria. Delivery times are estimates. Please inspect goods on delivery and report visible damage
        within 48 hours. Risk passes to you on delivery; ownership passes on full payment.
      </p>
      <h2>Returns</h2>
      <p>
        Unused items in original, undamaged packaging may be returned within 7 days of delivery, subject to inspection. Return
        transport costs are borne by the customer unless the item was faulty or incorrect. Batteries that have been installed
        or cycled cannot be returned except under warranty.
      </p>
      <h2>Warranty</h2>
      <p>
        Products carry the warranty stated on the product page or warranty document. Warranty does not cover damage caused by
        incorrect installation, incompatible equipment, lightning or surges without suitable protection, water ingress, or
        misuse. Installation by a qualified installer is required to keep warranty valid.
      </p>
      <h2>Liability</h2>
      <p>
        Nothing in these terms limits rights you have under Nigerian consumer protection law, including the Federal Competition
        and Consumer Protection Act. Otherwise, our liability is limited to the price paid for the product concerned.
      </p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
    </LegalPage>
  );
}
