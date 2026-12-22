import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import { db, UPLOAD_DIR } from "./db";
import { blobEnabled } from "./uploads";

const TABLES = ["categories", "products", "orders", "order_items", "payments", "enquiries", "posts", "projects", "downloads", "dealers", "newsletter", "activity"];
const KEEP_DAYS = 14;

/**
 * Saves every table as one JSON file outside the "public" and "private" upload areas, so no page on the site
 * can serve it. Passwords, two-factor secrets and the session key are left out.
 */
export async function runBackup() {
  const tables: Record<string, unknown[]> = {
    settings: await db().prepare("SELECT * FROM settings WHERE left(key, 1) <> '_' OR key = '_content' ORDER BY key").all(),
    users: await db().prepare("SELECT id, email, name, role, active, created_at FROM users ORDER BY id").all(),
  };
  for (const t of TABLES) tables[t] = await db().prepare(`SELECT * FROM ${t} ORDER BY id`).all();
  const now = new Date();
  const name = `elhai-${now.toISOString().slice(0, 16).replace(/[:T]/g, "-")}.json`;
  const body = JSON.stringify({ exportedAt: now.toISOString(), tables });
  const cutoff = now.getTime() - KEEP_DAYS * 86400_000;

  if (blobEnabled()) {
    await put(`backups/${name}`, body, { access: "private", contentType: "application/json", allowOverwrite: true });
    const { blobs } = await list({ prefix: "backups/" });
    const old = blobs.filter((b) => new Date(b.uploadedAt).getTime() < cutoff).map((b) => b.pathname);
    if (old.length) await del(old);
  } else {
    const dir = path.join(UPLOAD_DIR, "backups");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), body);
    for (const f of await fs.readdir(dir)) {
      const file = path.join(dir, f);
      if (/^elhai-.*\.json$/.test(f) && (await fs.stat(file)).mtimeMs < cutoff) await fs.unlink(file);
    }
  }
  return { name, bytes: Buffer.byteLength(body) };
}
