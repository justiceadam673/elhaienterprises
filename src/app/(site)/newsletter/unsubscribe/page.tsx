import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { UnsubscribeForm } from "@/components/UnsubscribeForm";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: PageProps<"/newsletter/unsubscribe">) {
  const sp = await searchParams;
  return (
    <>
      <PageHero title="Unsubscribe" intro="Enter your email address to stop receiving our newsletter." crumbs={[{ name: "Unsubscribe" }]} />
      <section className="section-tight">
        <div className="page-shell narrow">
          <div className="quote-card">
            <UnsubscribeForm defaultEmail={typeof sp.email === "string" ? sp.email : ""} />
          </div>
        </div>
      </section>
    </>
  );
}
