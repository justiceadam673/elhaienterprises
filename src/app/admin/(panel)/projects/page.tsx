import Link from "next/link";
import { Empty, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getProjects } from "@/lib/data";

export const metadata = { title: "Projects" };

export default async function AdminProjects({ searchParams }: PageProps<"/admin/projects">) {
  await requireUser();
  const sp = await searchParams;
  const projects = await getProjects({ includeUnpublished: true });
  return (
    <>
      <PageHead title="Projects" sub="Real installations build trust. Add photos, location and the system used." actions={<Link href="/admin/projects/new" className="a-btn a-btn-primary">+ Add project</Link>} />
      <Flash sp={sp} />
      {projects.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/projects/${p.id}`}>{p.title}</Link>
                    <small>{p.location}</small>
                  </td>
                  <td>{p.systemSummary}</td>
                  <td>{p.published ? <Pill value="in_stock" label="Published" /> : <Pill value="cancelled" label="Hidden" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty href="/admin/projects/new" cta="Add your first project">
          No projects yet. Only publish genuine installations with the customer&apos;s permission.
        </Empty>
      )}
    </>
  );
}
