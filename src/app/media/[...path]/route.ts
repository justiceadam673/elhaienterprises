import fs from "node:fs/promises";
import path from "node:path";
import { MIME, resolveUpload } from "@/lib/uploads";

/** Serves files uploaded in the admin (product photos, datasheets, manuals). */
export async function GET(_req: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path: parts } = await ctx.params;
  const full = resolveUpload("public", parts.join("/"));
  if (!full) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(full);
    const ext = path.extname(full).toLowerCase();
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        ...(ext === ".pdf" ? { "Content-Disposition": `inline; filename="${path.basename(full)}"` } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
