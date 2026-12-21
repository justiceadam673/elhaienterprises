import path from "node:path";
import { MIME, readUpload } from "@/lib/uploads";

/** Serves files uploaded in the admin (product photos, datasheets, manuals). */
export async function GET(_req: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path: parts } = await ctx.params;
  const name = parts[parts.length - 1];
  const data = await readUpload("public", parts.join("/"));
  if (!data) return new Response("Not found", { status: 404 });
  const ext = path.extname(name).toLowerCase();
  return new Response(data, {
    headers: {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(ext === ".pdf" ? { "Content-Disposition": `inline; filename="${path.basename(name)}"` } : {}),
    },
  });
}
