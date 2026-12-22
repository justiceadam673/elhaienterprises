import "server-only";
import { connection } from "next/server";
import { FAQS, SOLUTIONS, type Faq, type Solution } from "./content";
import { db } from "./db";

/** Homepage, solution and FAQ text. Edited in the admin under "Website content", with these values until then. */

export interface TitleText {
  title: string;
  text: string;
}

export interface SiteContent {
  heroLine1: string;
  heroLine2: string;
  heroText: string;
  audiences: string[];
  stageTitle: string;
  rangeTitle: string;
  plannerTitle: string;
  plannerText: string;
  stockTitle: string;
  solutionsTitle: string;
  pathTitle: string;
  pillars: TitleText[];
  steps: TitleText[];
  partnerTitle: string;
  partnerText: string;
  guidesTitle: string;
  contactTitle: string;
  contactText: string;
  solutions: Record<string, Pick<Solution, "title" | "short" | "hero" | "intro" | "image">>;
  faqs: Faq[];
}

export const DEFAULT_CONTENT: SiteContent = {
  heroLine1: "Power your",
  heroLine2: "world forward.",
  heroText: "Solar inverters, lithium batteries, panels and complete systems, delivered across Nigeria.",
  audiences: ["Homes", "Businesses", "Solar installers", "Electrical dealers", "Regional distributors", "Project developers", "Schools & clinics"],
  stageTitle: "Featured",
  rangeTitle: "Everything between the sun and your socket.",
  plannerTitle: "Switch things on. See the system you need.",
  plannerText: "Tap what you want to run. The sizes and the matching products update as you go.",
  stockTitle: "Shop the range",
  solutionsTitle: "Built for where you are.",
  pathTitle: "From first message to lights on.",
  pillars: [
    { title: "Verified specifications", text: "Every product page lists the real ratings you need to size and install correctly." },
    { title: "Right-sized advice", text: "Tell us what you want to power. We recommend the system that fits, not the most expensive one." },
    { title: "Nationwide delivery", text: "A regional focus on the North-East and North-Central, delivering to all 36 states and the FCT." },
    { title: "Installer network", text: "We connect you with trained, authorised installers and support them on every job." },
  ],
  steps: [
    { title: "Choose or size", text: "Shop the catalogue, or let the planner find the right system." },
    { title: "Order or get a quote", text: "Check out priced items, or send your load list for a tailored quote." },
    { title: "Confirm and pay", text: "We confirm stock and delivery, then you pay." },
    { title: "Deliver and install", text: "Delivery to your site, and installation by an authorised partner." },
  ],
  partnerTitle: "Sell solar with us.",
  partnerText: "Installers, electrical dealers and distributors get partner pricing, product training, technical support and customer referrals in their area.",
  guidesTitle: "Solar, explained simply.",
  contactTitle: "Tell us what you're powering.",
  contactText: "Share a few details and our sales team will recommend the right system and send you a quote, usually within one working day.",
  solutions: Object.fromEntries(SOLUTIONS.map(({ slug, title, short, hero, intro, image }) => [slug, { title, short, hero, intro, image }])),
  faqs: FAQS,
};

export async function getSiteContent(): Promise<SiteContent> {
  await connection();
  const row = await db().prepare("SELECT value FROM settings WHERE key = '_content'").get();
  if (!row) return DEFAULT_CONTENT;
  try {
    const saved = JSON.parse(String(row.value)) as Partial<SiteContent>;
    return { ...DEFAULT_CONTENT, ...saved, solutions: { ...DEFAULT_CONTENT.solutions, ...saved.solutions } };
  } catch {
    return DEFAULT_CONTENT;
  }
}

/** The solution pages, with any text and photos the admin has changed. */
export function solutionsFrom(content: SiteContent): Solution[] {
  return SOLUTIONS.map((s) => ({ ...s, ...content.solutions[s.slug] }));
}

/* ------------------------------------------------- the plain-text format used in the admin form */

export const pairsToText = (items: TitleText[]) => items.map((i) => `${i.title} | ${i.text}`).join("\n");
export const faqsToText = (faqs: Faq[]) => faqs.map((f) => `${f.group} | ${f.q} | ${f.a}`).join("\n");

const rows = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

export function textToPairs(text: string): TitleText[] {
  return rows(text).map((line) => {
    const [title, ...rest] = line.split("|");
    return { title: title.trim(), text: rest.join("|").trim() };
  });
}

export function textToFaqs(text: string): Faq[] {
  return rows(text).flatMap((line) => {
    const [group, q, ...rest] = line.split("|").map((p) => p.trim());
    const a = rest.join(" | ");
    if (!group || !q || !a) return [];
    // Keeps the footer's #delivery and #warranty links working after an edit.
    return [{ group, q, a, id: FAQS.find((f) => f.q === q)?.id }];
  });
}
