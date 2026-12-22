import Link from "next/link";
import { notFound } from "next/navigation";
import { SafeForm } from "@/components/admin/SafeForm";
import { ConfirmButton, Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getCategories, getProductById } from "@/lib/data";
import { APPLICATION_LABELS, STOCK_LABELS } from "@/lib/format";
import { deleteProduct, saveProduct } from "../../../actions";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : await getProductById(Number(id));
  if (!isNew && !p) notFound();
  const categories = await getCategories();

  return (
    <>
      <PageHead
        title={isNew ? "Add product" : p!.name}
        sub={!isNew && p!.published ? <Link href={`/products/${p!.slug}`} target="_blank">View on site ↗</Link> : undefined}
        actions={<Link href="/admin/products" className="a-btn">← All products</Link>}
      />
      <Flash sp={sp} />
      {p?.isSample && (
        <div className="a-flash a-flash-warn">
          This is sample starter data. Check every specification, price and warranty against the manufacturer&apos;s datasheet, then untick
          &quot;Sample data&quot; below.
        </div>
      )}
      <SafeForm key={String(sp.saved)} action={saveProduct} className="a-form">
        {p && <input type="hidden" name="id" value={p.id} />}
        {p && <input type="hidden" name="stock_qty_was" value={p.stockQty ?? ""} />}
        {p && <input type="hidden" name="stock_status_was" value={p.stockStatus} />}
        <section className="a-card">
          <h2>Basics</h2>
          <div className="a-fields">
            <Field label="Product name" wide>
              <input name="name" required defaultValue={p?.name} placeholder="e.g. 5kW Hybrid Inverter · 48V" />
            </Field>
            <Field label="Category">
              <select name="category_id" defaultValue={p?.categoryId ?? categories[0]?.id}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Brand">
              <input name="brand" defaultValue={p?.brand} placeholder="e.g. Megarevo" />
            </Field>
            <Field label="Model number">
              <input name="model" defaultValue={p?.model} />
            </Field>
            <Field label="SKU" hint="Your stock code">
              <input name="sku" defaultValue={p?.sku} />
            </Field>
            <Field label="Short summary" hint="Shown on product cards and Google (max ~160 characters)" wide>
              <textarea name="summary" rows={2} maxLength={400} defaultValue={p?.summary} />
            </Field>
            <Field label="Full description" hint="Use ## for headings and - for bullet points" wide>
              <textarea name="description" rows={10} defaultValue={p?.description} />
            </Field>
          </div>
        </section>

        <section className="a-card">
          <h2>Price &amp; stock</h2>
          <div className="a-fields">
            <Field label="Price (₦)" hint="Leave empty for 'price on request'">
              <input name="price" inputMode="decimal" defaultValue={p?.priceKobo != null ? p.priceKobo / 100 : ""} />
            </Field>
            <Field label="Was price (₦)" hint="Optional, shows a saving">
              <input name="compare_price" inputMode="decimal" defaultValue={p?.comparePriceKobo != null ? p.comparePriceKobo / 100 : ""} />
            </Field>
            <Field label="Stock status">
              <select name="stock_status" defaultValue={p?.stockStatus ?? "in_stock"}>
                {Object.entries(STOCK_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Units in stock" hint="Optional. If set, stock goes down automatically with each order">
              <input name="stock_qty" inputMode="numeric" defaultValue={p?.stockQty ?? ""} />
            </Field>
            <label className="a-check a-wide">
              <input type="checkbox" name="show_price" defaultChecked={p ? p.showPrice || p.priceKobo == null : true} /> Show price and allow online
              ordering (untick to show &quot;Price on request&quot;)
            </label>
          </div>
        </section>

        <section className="a-card">
          <h2>Technical details (used for filters and the calculator)</h2>
          <div className="a-fields">
            <Field label="Power (kW)" hint="Inverters, panels (e.g. 0.55)">
              <input name="power_kw" inputMode="decimal" defaultValue={p?.powerKw ?? ""} />
            </Field>
            <Field label="Capacity (kWh)" hint="Batteries & systems">
              <input name="capacity_kwh" inputMode="decimal" defaultValue={p?.capacityKwh ?? ""} />
            </Field>
            <Field label="Voltage" hint="e.g. 48V, 51.2V">
              <input name="voltage" defaultValue={p?.voltage} />
            </Field>
            <Field label="Phase">
              <input name="phase" defaultValue={p?.phase} placeholder="Single-phase / Three-phase" />
            </Field>
            <Field label="Type" hint="e.g. Hybrid, Off-grid, LiFePO4, Monocrystalline">
              <input name="product_type" defaultValue={p?.productType} />
            </Field>
            <Field label="Warranty">
              <input name="warranty" defaultValue={p?.warranty} />
            </Field>
            <fieldset className="a-field a-wide">
              <span>Suitable for</span>
              <div className="a-inline">
                {Object.entries(APPLICATION_LABELS).map(([v, l]) => (
                  <label key={v} className="a-check">
                    <input type="checkbox" name="applications" value={v} defaultChecked={p?.applications.includes(v)} /> {l}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Key highlights" hint="One per line" wide>
              <textarea name="highlights" rows={4} defaultValue={p?.highlights.join("\n")} />
            </Field>
            <Field label="Specifications" hint="One per line as  Label: Value" wide>
              <textarea name="specs" rows={10} className="a-mono" defaultValue={p?.specs.map(([k, v]) => `${k}: ${v}`).join("\n")} />
            </Field>
          </div>
        </section>

        <section className="a-card">
          <h2>Photos &amp; documents</h2>
          {p && p.images.length > 0 && (
            <div className="a-thumbs">
              {p.images.map((src) => (
                <label key={src} className="a-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" />
                  <span>
                    <input type="checkbox" name="keep_images" value={src} defaultChecked /> Keep
                  </span>
                </label>
              ))}
            </div>
          )}
          <div className="a-fields">
            <Field label="Upload photos" hint="JPG, PNG or WebP. Large photos are made smaller for you. The first photo is the main image" wide>
              <input type="file" name="image_files" accept="image/jpeg,image/png,image/webp,image/avif" multiple />
            </Field>
            <Field label="Or add image links" hint="https:// links, one per line" wide>
              <textarea name="image_urls" rows={2} />
            </Field>
            <Field label="Datasheet link">
              <input name="datasheet_url" defaultValue={p?.datasheetUrl} />
            </Field>
            <Field label="Or upload datasheet (PDF)" hint="Up to 4 MB">
              <input type="file" name="datasheet_file" accept=".pdf" />
            </Field>
          </div>
        </section>

        <section className="a-card">
          <h2>Visibility</h2>
          <div className="a-fields">
            <label className="a-check">
              <input type="checkbox" name="published" defaultChecked={p ? p.published : true} /> Published on the website
            </label>
            <label className="a-check">
              <input type="checkbox" name="featured" defaultChecked={p?.featured} /> Featured on the homepage
            </label>
            <label className="a-check">
              <input type="checkbox" name="is_sample" defaultChecked={p?.isSample} /> Sample data (not yet verified)
            </label>
            <Field label="Sort order" hint="Lower numbers show first">
              <input name="sort" inputMode="numeric" defaultValue={p?.sort ?? 0} />
            </Field>
            <Field label="Web address (slug)" hint="Leave empty to create from the name">
              <input name="slug" defaultValue={p?.slug} />
            </Field>
          </div>
        </section>

        <div className="a-sticky-actions">
          <button className="a-btn a-btn-primary">Save product</button>
        </div>
      </SafeForm>
      {p && user.role === "admin" && (
        <form action={deleteProduct} className="a-danger-zone">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message={`Delete ${p.name}? This cannot be undone.`}>Delete product</ConfirmButton>
        </form>
      )}
    </>
  );
}
