import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon, BoltIcon, ShieldIcon, ToolIcon, TruckIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Us: Solar Sales, Distribution & Market Development",
  description:
    "Elhai Energy supplies solar inverters, lithium batteries, panels and energy-storage systems across Nigeria, and builds a network of trained dealers and installers.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { icon: ShieldIcon, t: "Honest information", d: "Accurate specifications, real warranty terms and no inflated claims, so customers and installers can rely on what we say." },
  { icon: BoltIcon, t: "Right-sized systems", d: "We recommend what fits the load and budget. A smaller system that works beats a bigger one that doesn't." },
  { icon: ToolIcon, t: "Support for installers", d: "Training, technical guidance and responsive after-sales support for the people doing the work on site." },
  { icon: TruckIcon, t: "Reach where it's needed", d: "A regional focus on the North-East and North-Central, growing a dependable distribution network nationwide." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="ABOUT US"
        title="Dependable energy, built on trust and local know-how."
        intro={`${s.brand_name} promotes and supplies solar inverters, lithium batteries, solar panels and complete energy-storage solutions for homes, businesses and institutions across Nigeria.`}
        crumbs={[{ name: "About" }]}
      >
        <div className="page-hero-image about-image" role="img" aria-label="Solar panels producing clean energy" />
      </PageHero>

      <section className="section-tight">
        <div className="page-shell split">
          <div className="section-heading">
            <span className="eyebrow">OUR STORY</span>
            <h2>From brand promotion to a national partner network.</h2>
          </div>
          <div className="prose">
            <p>
              Our team&apos;s background is in solar brand promotion, sales representation and regional distributor
              development for international energy-storage manufacturers in Nigeria. That work taught us what installers,
              dealers and end users really need: accurate product information, fair pricing, stock they can rely on and
              someone who picks up the phone after the sale.
            </p>
            <p>
              Today we serve solar installers and technicians, electrical dealers, distributors, renewable-energy
              companies, business owners, facility managers, project developers and households. We supply residential,
              commercial and industrial systems, with a growing focus on mini-grid and community projects.
            </p>
            <p>
              Our goal is simple: make it easier for every Nigerian home and business to choose the right solar system,
              and to find a trained, authorised partner to install and support it.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="page-shell">
          <div className="section-heading">
            <span className="eyebrow">WHAT WE STAND FOR</span>
            <h2>How we work</h2>
          </div>
          <div className="pillar-grid">
            {VALUES.map((v, i) => (
              <Reveal key={v.t} delay={i * 0.06}>
                <div className="pillar">
                  <span className="pillar-icon">
                    <v.icon size={24} />
                  </span>
                  <h3>{v.t}</h3>
                  <p>{v.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="calc-band">
        <div className="page-shell calc-band-inner">
          <div>
            <span className="eyebrow eyebrow-light">WORK WITH US</span>
            <h2>Whether you&apos;re buying one battery or supplying a region.</h2>
          </div>
          <div className="hero-actions">
            <Link href="/products" className="button button-light">
              Shop products <ArrowIcon />
            </Link>
            <Link href="/partners" className="button button-outline-light">
              Become a partner
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
