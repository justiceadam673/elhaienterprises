import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { TrackOrderForm } from "@/components/TrackOrderForm";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your Elhai Enterprise order with your order number and phone number.",
  alternates: { canonical: "/orders/track" },
};

export default async function TrackPage({ searchParams }: PageProps<"/orders/track">) {
  const sp = await searchParams;
  return (
    <>
      <PageHero
        title="Track your order"
        intro="Enter your order number (it starts with ELH-) and the phone number you used at checkout."
        crumbs={[{ name: "Track order" }]}
      />
      <section className="section-tight">
        <div className="page-shell narrow">
          {sp.payment === "unknown" && (
            <div className="notice notice-warn">
              We couldn&apos;t match that payment to an order automatically. If you were charged, don&apos;t worry. Contact
              us with your order number and we&apos;ll confirm it.
            </div>
          )}
          <div className="quote-card">
            <TrackOrderForm defaultRef={typeof sp.ref === "string" ? sp.ref : ""} />
          </div>
        </div>
      </section>
    </>
  );
}
