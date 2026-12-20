import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { getDealers } from "@/lib/data";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { telLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find an Authorised Solar Dealer or Installer Near You",
  description: "Find authorised solar dealers, installers and distributors by state across Nigeria.",
  alternates: { canonical: "/dealers" },
};

export default async function DealersPage({ searchParams }: PageProps<"/dealers">) {
  const sp = await searchParams;
  const state = typeof sp.state === "string" ? sp.state : "";
  const all = await getDealers();
  const dealers = state ? all.filter((d) => d.state === state) : all;
  const states = [...new Set(all.map((d) => d.state))];

  return (
    <>
      <PageHero
        eyebrow="DEALER LOCATOR"
        title="Find a dealer or installer near you."
        intro="Our authorised partners can supply, install and support your system locally."
        crumbs={[{ name: "Find a dealer" }]}
      />
      <section className="section-tight">
        <div className="page-shell">
          <form className="dealer-filter" method="get">
            <label>
              <span>State</span>
              <select name="state" defaultValue={state}>
                <option value="">All states</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                    {states.includes(s) ? "" : " (none yet)"}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="button button-primary button-small">
              Search
            </button>
          </form>
          {dealers.length ? (
            <div className="dealer-grid">
              {dealers.map((d) => (
                <article key={d.id} className="dealer-card">
                  <span className="shop-card-cat">{d.dealerType}</span>
                  <h2>{d.name}</h2>
                  <p>
                    <PinIcon size={16} /> {[d.address, d.city, d.state].filter(Boolean).join(", ")}
                  </p>
                  {d.phone && (
                    <a href={telLink(d.phone)}>
                      <PhoneIcon size={16} /> {d.phone}
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>{state ? `No listed partners in ${state} yet.` : "Our dealer map is being updated."}</h2>
              <p>Contact our team and we&apos;ll connect you with the nearest authorised dealer or installer.</p>
              <div className="hero-actions">
                <Link href="/contact" className="button button-primary">
                  Contact us <ArrowIcon />
                </Link>
                <Link href="/partners" className="button button-quiet">
                  Become a partner in {state || "your area"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
