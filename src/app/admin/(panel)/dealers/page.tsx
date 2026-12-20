import { ConfirmButton, Empty, Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getDealers } from "@/lib/data";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { deleteDealer, saveDealer } from "../../actions";

export const metadata = { title: "Dealers" };

function DealerFields({ d }: { d?: Awaited<ReturnType<typeof getDealers>>[number] }) {
  return (
    <div className="a-fields">
      <Field label="Business name">
        <input name="name" required defaultValue={d?.name} />
      </Field>
      <Field label="Type">
        <select name="dealer_type" defaultValue={d?.dealerType ?? "Authorised dealer"}>
          <option>Authorised dealer</option>
          <option>Authorised installer</option>
          <option>Regional distributor</option>
          <option>Service centre</option>
        </select>
      </Field>
      <Field label="State">
        <select name="state" required defaultValue={d?.state ?? ""}>
          <option value="" disabled>
            Choose
          </option>
          {NIGERIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label="City">
        <input name="city" defaultValue={d?.city} />
      </Field>
      <Field label="Address">
        <input name="address" defaultValue={d?.address} />
      </Field>
      <Field label="Phone">
        <input name="phone" defaultValue={d?.phone} />
      </Field>
      <label className="a-check">
        <input type="checkbox" name="published" defaultChecked={d ? d.published : true} /> Show on dealer locator
      </label>
    </div>
  );
}

export default async function AdminDealers({ searchParams }: PageProps<"/admin/dealers">) {
  await requireUser();
  const sp = await searchParams;
  const dealers = await getDealers({ includeUnpublished: true });
  return (
    <>
      <PageHead title="Dealers & installers" sub="Approved partners appear on the public dealer locator. Only list verified partners." />
      <Flash sp={sp} />
      <form action={saveDealer} className="a-card a-form">
        <h2>Add a dealer</h2>
        <DealerFields />
        <button className="a-btn a-btn-primary">Add dealer</button>
      </form>
      {dealers.length ? (
        dealers.map((d) => (
          <details key={d.id} className="a-card">
            <summary>
              <strong>{d.name}</strong> · {d.dealerType} · {[d.city, d.state].filter(Boolean).join(", ")} {!d.published && "(hidden)"}
            </summary>
            <form action={saveDealer} className="a-form">
              <input type="hidden" name="id" value={d.id} />
              <DealerFields d={d} />
              <button className="a-btn">Save</button>
            </form>
            <form action={deleteDealer} className="a-danger-zone">
              <input type="hidden" name="id" value={d.id} />
              <ConfirmButton className="a-btn a-btn-small a-btn-danger" message={`Remove ${d.name}?`}>
                Remove
              </ConfirmButton>
            </form>
          </details>
        ))
      ) : (
        <Empty>No dealers listed yet.</Empty>
      )}
    </>
  );
}
