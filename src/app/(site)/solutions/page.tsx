import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getSiteContent, solutionsFrom } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Solar Solutions for Homes, Businesses & Communities",
  description:
    "Solar and energy-storage solutions for Nigerian homes, commercial and industrial sites, and mini-grid and community projects. Sized to your load, supplied with full documentation.",
  alternates: { canonical: "/solutions" },
};

export default async function SolutionsPage() {
  const solutions = solutionsFrom(await getSiteContent());
  return (
    <>
      <PageHero
        title="One sun. Many ways forward."
        intro="We match equipment to how you actually use power, whether that's a family home, a busy business or a whole community."
        crumbs={[{ name: "Solutions" }]}
      />
      <section className="section-tight">
        <div className="page-shell solution-rows">
          {solutions.map((s, i) => (
            <Reveal key={s.slug}>
              <Link href={`/solutions/${s.slug}`} className={`solution-row${i % 2 ? " is-flipped" : ""}`}>
                <div className="solution-row-media" style={{ backgroundImage: `url("${s.image}")` }} role="img" aria-label={s.title} />
                <div className="solution-row-copy">
                  <h2>{s.title}</h2>
                  <p>{s.intro}</p>
                  <ul>
                    {s.benefits.slice(0, 3).map((b) => (
                      <li key={b.title}>{b.title}</li>
                    ))}
                  </ul>
                  <span className="text-link">
                    Explore {s.title.toLowerCase()} <ArrowIcon />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
