import { Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/data";
import { saveCategory } from "../../actions";

export const metadata = { title: "Categories" };

export default async function AdminCategories({ searchParams }: PageProps<"/admin/categories">) {
  const user = await requireUser();
  const sp = await searchParams;
  const categories = await getCategories();
  const canEdit = user.role === "admin";
  return (
    <>
      <PageHead title="Categories" sub="Names and descriptions appear in the menu, category pages and Google results." />
      <Flash sp={sp} />
      {categories.map((c) => (
        <form key={c.id} action={saveCategory} className="a-card a-form">
          <input type="hidden" name="id" value={c.id} />
          <div className="a-card-head">
            <h2>{c.name}</h2>
            <small>/products/category/{c.slug} · {c.productCount} products</small>
          </div>
          <fieldset disabled={!canEdit} className="a-fields">
            <Field label="Name">
              <input name="name" defaultValue={c.name} required />
            </Field>
            <Field label="Short name">
              <input name="short_name" defaultValue={c.shortName} />
            </Field>
            <Field label="Sort">
              <input name="sort" defaultValue={String(categories.indexOf(c))} inputMode="numeric" />
            </Field>
            <Field label="Description" wide>
              <input name="description" defaultValue={c.description} />
            </Field>
            <Field label="Search engine introduction" hint="Shown at the top of the category page and as the Google description" wide>
              <textarea name="seo_intro" rows={2} defaultValue={c.seoIntro} />
            </Field>
          </fieldset>
          {canEdit && <button className="a-btn">Save</button>}
        </form>
      ))}
      {canEdit && (
        <form action={saveCategory} className="a-card a-form">
          <h2>Add a category</h2>
          <div className="a-fields">
            <Field label="Name">
              <input name="name" required />
            </Field>
            <Field label="Short name">
              <input name="short_name" />
            </Field>
            <Field label="Description" wide>
              <input name="description" />
            </Field>
            <Field label="Search engine introduction" wide>
              <textarea name="seo_intro" rows={2} />
            </Field>
          </div>
          <button className="a-btn a-btn-primary">Add category</button>
        </form>
      )}
    </>
  );
}
