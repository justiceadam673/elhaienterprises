import fs from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { MIME, resolveUpload } from "@/lib/uploads";

/** Private customer attachments: only signed-in staff can download them. */
export async function GET(_req: Request, ctx: RouteContext<"/admin/files/[...path]">) {
  if (!(await getCurrentUser())) return new Response("Unauthorized", { status: 401 });
  const { path: parts } = await ctx.params;
  const full = resolveUpload("private", parts.join("/"));
  if (!full) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(full);
    const ext = path.extname(full).toLowerCase();
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${path.basename(full)}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
