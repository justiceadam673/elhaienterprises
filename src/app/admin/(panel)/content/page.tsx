import { SafeForm } from "@/components/admin/SafeForm";
import { Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { faqsToText, getSiteContent, pairsToText, solutionsFrom, type SiteContent } from "@/lib/site-content";
import { saveContent } from "../../actions";

export const metadata = { title: "Website content" };

export default async function AdminContent({ searchParams }: PageProps<"/admin/content">) {
  await requireUser();
  const sp = await searchParams;
  const c = await getSiteContent();
  const text = (key: keyof SiteContent, label: string, hint?: string) => (
    <Field label={label} hint={hint} wide>
      <input name={key} defaultValue={String(c[key])} maxLength={300} />
    </Field>
  );
  return (
    <>
      <PageHead title="Website content" sub="The words and photos on the homepage, solution pages and FAQs. Products come from Products, and guides from Blog & news." />
      <Flash sp={sp} />
      <SafeForm key={String(sp.saved)} action={saveContent} className="a-form">
        <section className="a-card">
          <h2>Top of the homepage</h2>
          <div className="a-fields">
            {text("heroLine1", "Headline, first line")}
            {text("heroLine2", "Headline, second line")}
            {text("heroText", "Text under the headline")}
            <Field label="Moving strip" hint="One per line" wide>
              <textarea name="audiences" rows={5} defaultValue={c.audiences.join("\n")} />
            </Field>
          </div>
        </section>
        <section className="a-card">
          <h2>Homepage sections</h2>
          <p className="a-muted">The big product section shows products marked “featured”. Categories, sizes and prices update by themselves.</p>
          <div className="a-fields">
            {text("stageTitle", "Featured products heading")}
            {text("rangeTitle", "Categories heading")}
            {text("plannerTitle", "Planner heading")}
            {text("plannerText", "Planner text")}
            {text("stockTitle", "Product list heading")}
            {text("solutionsTitle", "Solutions heading")}
            {text("pathTitle", "How it works heading")}
            <Field label="How it works steps" hint="One per line: Title | Text" wide>
              <textarea name="steps" rows={5} defaultValue={pairsToText(c.steps)} />
            </Field>
            <Field label="Reasons to choose us" hint="One per line: Title | Text" wide>
              <textarea name="pillars" rows={5} defaultValue={pairsToText(c.pillars)} />
            </Field>
            {text("partnerTitle", "Partner heading")}
            {text("partnerText", "Partner text")}
            {text("guidesTitle", "Guides heading")}
            {text("contactTitle", "Quote form heading")}
            {text("contactText", "Quote form text")}
          </div>
        </section>
        {solutionsFrom(c).map((s) => (
          <section className="a-card" key={s.slug}>
            <h2>Solution page: {s.title}</h2>
            <div className="a-fields">
              <Field label="Name">
                <input name={`${s.slug}.title`} defaultValue={s.title} maxLength={80} />
              </Field>
              <Field label="Short description">
                <input name={`${s.slug}.short`} defaultValue={s.short} maxLength={200} />
              </Field>
              <Field label="Page headline" wide>
                <input name={`${s.slug}.hero`} defaultValue={s.hero} maxLength={160} />
              </Field>
              <Field label="Page introduction" wide>
                <textarea name={`${s.slug}.intro`} rows={3} defaultValue={s.intro} />
              </Field>
              <Field label="Photo link" hint="Filled in for you when you upload">
                <input name={`${s.slug}.image`} defaultValue={s.image} />
              </Field>
              <Field label="Upload a new photo" hint="Wide photos work best">
                <input type="file" name={`${s.slug}.file`} accept="image/*" />
              </Field>
            </div>
          </section>
        ))}
        <section className="a-card">
          <h2>FAQs</h2>
          <div className="a-fields">
            <Field label="Questions and answers" hint="One per line: Topic | Question | Answer" wide>
              <textarea name="faqs" rows={16} defaultValue={faqsToText(c.faqs)} />
            </Field>
          </div>
        </section>
        <div className="a-sticky-actions">
          <button className="a-btn a-btn-primary">Save content</button>
        </div>
      </SafeForm>
    </>
  );
}
