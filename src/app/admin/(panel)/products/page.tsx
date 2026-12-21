import Link from "next/link";
import { Empty, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getCategories, getProducts } from "@/lib/data";
import { formatNaira, STOCK_LABELS } from "@/lib/format";
import { quickUpdateProduct } from "../../actions";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  await requireUser();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const [all, categories] = await Promise.all([getProducts({ includeUnpublished: true, q: q || undefined, category: category || undefined }), getCategories()]);
  const products = sp.sample ? all.filter((p) => p.isSample) : all;
  return (
    <>
      <PageHead
        title="Products"
        sub="Update prices and stock right here, or open a product to edit everything."
        actions={
          <Link href="/admin/products/new" className="a-btn a-btn-primary">
            + Add product
          </Link>
        }
      />
      <Flash sp={sp} />
      <form className="a-filters">
        <input name="q" defaultValue={q} placeholder="Search products" />
        <select name="category" defaultValue={category}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="a-check">
          <input type="checkbox" name="sample" value="1" defaultChecked={Boolean(sp.sample)} /> Sample only
        </label>
        <button className="a-btn">Filter</button>
      </form>
      {products.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price (₦) &amp; stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                    <small>
                      {p.sku || "no SKU"} {p.isSample && <span className="a-pill a-pill-amber">sample data</span>}
                    </small>
                  </td>
                  <td>{p.categoryName}</td>
                  <td>
                    <form action={quickUpdateProduct} className="a-inline">
                      <input type="hidden" name="id" value={p.id} />
                      <input name="price" defaultValue={p.priceKobo != null ? p.priceKobo / 100 : ""} placeholder="On request" inputMode="decimal" aria-label="Price in naira" />
                      <input type="hidden" name="stock_status_was" value={p.stockStatus} />
                      <select name="stock_status" defaultValue={p.stockStatus} aria-label="Stock status">
                        {Object.entries(STOCK_LABELS).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                      <button className="a-btn a-btn-small">Save</button>
                    </form>
                    {!p.showPrice && p.priceKobo != null && <small>Price hidden on site ({formatNaira(p.priceKobo)})</small>}
                  </td>
                  <td>
                    {p.published ? <Pill value="in_stock" label="Published" /> : <Pill value="cancelled" label="Hidden" />}{" "}
                    {p.featured && <Pill value="preorder" label="Featured" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty href="/admin/products/new" cta="Add product">
          No products found.
        </Empty>
      )}
    </>
  );
}
