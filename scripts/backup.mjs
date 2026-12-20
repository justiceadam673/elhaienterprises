// Makes a safe copy of the database (and lists uploads to copy alongside it).
// Usage: npm run backup            -> backups/elhai-YYYY-MM-DD-HHMM.db
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "elhai.db");
const outDir = process.env.BACKUP_DIR || path.join(process.cwd(), "backups");
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const out = path.join(outDir, `elhai-${stamp}.db`);
const db = new DatabaseSync(dbPath);
db.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
db.close();
// keep the 30 most recent backups
const files = fs.readdirSync(outDir).filter((f) => f.startsWith("elhai-") && f.endsWith(".db")).sort();
for (const f of files.slice(0, Math.max(0, files.length - 30))) fs.unlinkSync(path.join(outDir, f));
console.log(`Backup written: ${out}`);
console.log(`Also back up the uploads folder: ${process.env.UPLOAD_DIR || path.join(path.dirname(dbPath), "uploads")}`);
