import Link from "next/link";
import { notFound } from "next/navigation";
import { SafeForm } from "@/components/admin/SafeForm";
import { ConfirmButton, Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { deletePost, savePost } from "../../../actions";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : (await db().prepare("SELECT * FROM posts WHERE id = ?").get(Number(id)) as Record<string, string> | undefined);
  if (!isNew && !p) notFound();
  const publishedAt = (p?.published_at ?? new Date().toISOString().slice(0, 16).replace("T", " ")).slice(0, 16).replace(" ", "T");
  return (
    <>
      <PageHead
        title={isNew ? "New post" : p!.title}
        sub={p && Number(p.published) ? <Link href={`/blog/${p.slug}`} target="_blank">View on site ↗</Link> : undefined}
        actions={<Link href="/admin/posts" className="a-btn">← All posts</Link>}
      />
      <Flash sp={sp} />
      <SafeForm key={String(sp.saved)} action={savePost} className="a-form a-card">
        {p && <input type="hidden" name="id" value={p.id} />}
        <div className="a-fields">
          <Field label="Title" wide>
            <input name="title" required defaultValue={p?.title} />
          </Field>
          <Field label="Summary" hint="1–2 sentences. Shown on cards and in Google" wide>
            <textarea name="excerpt" rows={2} maxLength={400} defaultValue={p?.excerpt} />
          </Field>
          <Field label="Article" hint="## Heading, - bullet, **bold**, [link text](/products)" wide>
            <textarea name="body" rows={18} className="a-mono" defaultValue={p?.body} />
          </Field>
          <Field label="Category">
            <input name="category" defaultValue={p?.category ?? "Guides"} list="post-cats" />
            <datalist id="post-cats">
              <option>Guides</option>
              <option>Batteries</option>
              <option>Inverters</option>
              <option>Maintenance</option>
              <option>Partners</option>
              <option>News</option>
              <option>Training</option>
            </datalist>
          </Field>
          <Field label="Author">
            <input name="author" defaultValue={p?.author ?? "Elhai Enterprise team"} />
          </Field>
          <Field label="Publish date" hint="Future dates are scheduled">
            <input type="datetime-local" name="published_at" defaultValue={publishedAt} />
          </Field>
          <Field label="Cover image link">
            <input name="cover_image" defaultValue={p?.cover_image} />
          </Field>
          <Field label="Or upload cover image">
            <input type="file" name="cover_file" accept="image/jpeg,image/png,image/webp" />
          </Field>
          <Field label="Web address (slug)">
            <input name="slug" defaultValue={p?.slug} />
          </Field>
          <label className="a-check">
            <input type="checkbox" name="published" defaultChecked={p ? Boolean(Number(p.published)) : true} /> Published
          </label>
        </div>
        <button className="a-btn a-btn-primary">Save post</button>
      </SafeForm>
      {p && (
        <form action={deletePost} className="a-danger-zone">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="Delete this post?">Delete post</ConfirmButton>
        </form>
      )}
    </>
  );
}
