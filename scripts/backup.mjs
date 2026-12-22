// Exports every table to a JSON file you can keep off-site.
// Usage: DATABASE_URL=postgres://... npm run backup   ->  backups/elhai-YYYY-MM-DD-HHMM.json
// (Neon also keeps automatic point-in-time history; this is an extra copy you control.)
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("Set DATABASE_URL first.");
  process.exit(1);
}
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const sql = postgres(url, { prepare: false, ssl: local ? false : "require", max: 1 });
const tables = ["settings", "categories", "products", "orders", "order_items", "payments", "enquiries", "posts", "projects", "downloads", "dealers", "newsletter", "users", "activity"];
const out = { exportedAt: new Date().toISOString(), tables: {} };
for (const t of tables) out.tables[t] = await sql.unsafe(`SELECT * FROM ${t} ORDER BY 1`);
await sql.end();
const dir = process.env.BACKUP_DIR || path.join(process.cwd(), "backups");
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `elhai-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.json`);
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log(`Backup written: ${file}`);
