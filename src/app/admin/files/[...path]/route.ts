import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { MIME, readUpload } from "@/lib/uploads";

/** Private customer attachments: only signed-in staff can download them. */
export async function GET(_req: Request, ctx: RouteContext<"/admin/files/[...path]">) {
  if (!(await getCurrentUser())) return new Response("Unauthorized", { status: 401 });
  const { path: parts } = await ctx.params;
  const name = parts[parts.length - 1];
  const data = await readUpload("private", parts.join("/"));
  if (!data) return new Response("Not found", { status: 404 });
  const ext = path.extname(name).toLowerCase();
  return new Response(data, {
    headers: {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${path.basename(name)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
