import Link from "next/link";
import { Empty, Flash, PageHead, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Blog & news" };

export default async function AdminPosts({ searchParams }: PageProps<"/admin/posts">) {
  await requireUser();
  const sp = await searchParams;
  const posts = await getPosts({ includeUnpublished: true });
  return (
    <>
      <PageHead title="Blog & news" sub="Guides, product news, training notices and announcements. Regular posts help you rank on Google." actions={<Link href="/admin/posts/new" className="a-btn a-btn-primary">+ New post</Link>} />
      <Flash sp={sp} />
      {posts.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/posts/${p.id}`}>{p.title}</Link>
                  </td>
                  <td>{p.category}</td>
                  <td>{formatDate(p.publishedAt)}</td>
                  <td>{p.published ? <Pill value="in_stock" label="Published" /> : <Pill value="cancelled" label="Draft" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty href="/admin/posts/new" cta="Write a post">No posts yet.</Empty>
      )}
    </>
  );
}
