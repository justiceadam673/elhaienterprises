import { SafeForm } from "@/components/admin/SafeForm";
import { ConfirmButton, Empty, Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getDownloads, getProducts } from "@/lib/data";
import { formatBytes } from "@/lib/format";
import { addDownload, deleteDownload } from "../../actions";

export const metadata = { title: "Downloads" };

export default async function AdminDownloads({ searchParams }: PageProps<"/admin/downloads">) {
  await requireUser();
  const sp = await searchParams;
  const [downloads, products] = await Promise.all([getDownloads({ includeUnpublished: true }), getProducts({ includeUnpublished: true })]);
  return (
    <>
      <PageHead title="Downloads" sub="Datasheets, manuals, warranty documents and brochures. Linked documents also appear on product pages." />
      <Flash sp={sp} />
      <SafeForm key={String(sp.saved)} action={addDownload} className="a-card a-form">
        <h2>Add a document</h2>
        <div className="a-fields">
          <Field label="Title">
            <input name="title" required placeholder="e.g. 5kW Hybrid Inverter datasheet" />
          </Field>
          <Field label="Type">
            <select name="category">
              <option value="datasheet">Datasheet</option>
              <option value="manual">Manual</option>
              <option value="warranty">Warranty</option>
              <option value="brochure">Brochure</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Product" hint="Optional">
            <select name="product_id" defaultValue="">
              <option value="">Not product-specific</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Upload file" hint="PDF, Word, Excel or image up to 4 MB. For larger files, paste a link">
            <input type="file" name="file" accept=".pdf,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png,.webp" />
          </Field>
          <Field label="Or paste an https link">
            <input name="url" />
          </Field>
        </div>
        <button className="a-btn a-btn-primary">Add document</button>
      </SafeForm>
      {downloads.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <tbody>
              {downloads.map((d) => (
                <tr key={d.id}>
                  <td>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      {d.title}
                    </a>
                    <small>
                      {d.category}
                      {d.productName ? ` · ${d.productName}` : ""} {formatBytes(d.sizeBytes)}
                    </small>
                  </td>
                  <td>
                    <form action={deleteDownload}>
                      <input type="hidden" name="id" value={d.id} />
                      <ConfirmButton className="a-btn a-btn-small a-btn-danger" message="Delete this document?">
                        Delete
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>No documents yet.</Empty>
      )}
    </>
  );
}
