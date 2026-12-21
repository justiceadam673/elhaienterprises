import Link from "next/link";
import { notFound } from "next/navigation";
import { SafeForm } from "@/components/admin/SafeForm";
import { ConfirmButton, Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { APPLICATION_LABELS } from "@/lib/format";
import { deleteProject, saveProject } from "../../../actions";

export const metadata = { title: "Edit project" };

export default async function EditProject({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : (await db().prepare("SELECT * FROM projects WHERE id = ?").get(Number(id)) as Record<string, string> | undefined);
  if (!isNew && !p) notFound();
  const gallery: string[] = p ? JSON.parse(p.gallery || "[]") : [];
  return (
    <>
      <PageHead title={isNew ? "Add project" : p!.title} actions={<Link href="/admin/projects" className="a-btn">← All projects</Link>} />
      <Flash sp={sp} />
      <SafeForm key={String(sp.saved)} action={saveProject} className="a-form a-card">
        {p && <input type="hidden" name="id" value={p.id} />}
        <div className="a-fields">
          <Field label="Project title" wide>
            <input name="title" required defaultValue={p?.title} placeholder="e.g. 10kW hybrid system for a clinic" />
          </Field>
          <Field label="Location">
            <input name="location" defaultValue={p?.location} placeholder="e.g. Jos, Plateau" />
          </Field>
          <Field label="Segment">
            <select name="segment" defaultValue={p?.segment ?? "residential"}>
              {Object.entries(APPLICATION_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Completed">
            <input type="date" name="completed_on" defaultValue={p?.completed_on} />
          </Field>
          <Field label="System summary" wide>
            <input name="system_summary" defaultValue={p?.system_summary} placeholder="10kW inverter · 15kWh lithium · 16 × 550W panels" />
          </Field>
          <Field label="Story" hint="The challenge, the system and the result" wide>
            <textarea name="body" rows={10} defaultValue={p?.body} />
          </Field>
          <Field label="Cover image link">
            <input name="cover_image" defaultValue={p?.cover_image} />
          </Field>
          <Field label="Or upload cover">
            <input type="file" name="cover_file" accept="image/jpeg,image/png,image/webp" />
          </Field>
          {gallery.length > 0 && (
            <div className="a-thumbs a-wide">
              {gallery.map((src) => (
                <label key={src} className="a-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" />
                  <span>
                    <input type="checkbox" name="keep_gallery" value={src} defaultChecked /> Keep
                  </span>
                </label>
              ))}
            </div>
          )}
          <Field label="Add gallery photos" wide>
            <input type="file" name="gallery_files" accept="image/jpeg,image/png,image/webp" multiple />
          </Field>
          <Field label="Web address (slug)">
            <input name="slug" defaultValue={p?.slug} />
          </Field>
          <label className="a-check">
            <input type="checkbox" name="published" defaultChecked={p ? Boolean(Number(p.published)) : true} /> Published
          </label>
        </div>
        <button className="a-btn a-btn-primary">Save project</button>
      </SafeForm>
      {p && (
        <form action={deleteProject} className="a-danger-zone">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="Delete this project?">Delete project</ConfirmButton>
        </form>
      )}
    </>
  );
}
