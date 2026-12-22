import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { UPLOAD_DIR } from "./db";

/**
 * On Vercel the disk is read-only, so files go to Vercel Blob. A connected store provides either
 * BLOB_READ_WRITE_TOKEN, or BLOB_STORE_ID, which the Blob SDK uses with Vercel's own sign-in token.
 */
export const blobEnabled = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL && process.env.BLOB_STORE_ID));

/** Vercel limits a request body to about 4.5 MB, so uploads are capped a little below that there. */
const PLATFORM_MAX = process.env.VERCEL ? 4 * 1024 * 1024 : Infinity;

export const ALLOWED: Record<string, string[]> = {
  image: [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"],
  document: [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".xlsx", ".xls", ".csv", ".docx", ".doc", ".txt"],
};

export const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".csv": "text/csv",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".doc": "application/msword",
  ".txt": "text/plain",
};

/** Magic-byte check so a renamed executable cannot pass as an image or PDF. */
function looksLike(ext: string, buf: Buffer) {
  const hex = buf.subarray(0, 12).toString("hex");
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return hex.startsWith("ffd8ff");
    case ".png":
      return hex.startsWith("89504e47");
    case ".gif":
      return hex.startsWith("47494638");
    case ".webp":
      return hex.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP";
    case ".avif":
      return buf.subarray(4, 12).toString().startsWith("ftyp");
    case ".pdf":
      return buf.subarray(0, 5).toString() === "%PDF-";
    case ".xlsx":
    case ".docx":
      return hex.startsWith("504b0304");
    case ".xls":
    case ".doc":
      return hex.startsWith("d0cf11e0");
    default:
      return !buf.includes(0);
  }
}

/**
 * Saves an uploaded file under UPLOAD_DIR/<area>/. Files in "public" are
 * served at /media/...; files in "private" are only reachable from the admin.
 */
export async function saveUpload(
  file: File,
  opts: { area: "public" | "private"; kind: keyof typeof ALLOWED; maxBytes?: number; folder?: string },
) {
  const max = Math.min(opts.maxBytes ?? 8 * 1024 * 1024, PLATFORM_MAX);
  if (file.size === 0) throw new Error("The file is empty.");
  if (file.size > max) throw new Error(`File is too large (max ${Math.round(max / 1024 / 1024)} MB).`);
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED[opts.kind].includes(ext)) throw new Error(`That file type is not allowed (${ALLOWED[opts.kind].join(", ")}).`);
  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLike(ext, buf)) throw new Error("The file content does not match its type.");
  const base = path
    .basename(file.name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "file";
  const name = `${base}-${crypto.randomBytes(5).toString("hex")}${ext}`;
  const folder = (opts.folder || "").replace(/[^a-z0-9-]/g, "");
  if (blobEnabled()) {
    // The store is private: files are only reachable through /media (public area) or the admin (private area).
    const rel = [folder, name].filter(Boolean).join("/");
    await put(`${opts.area}/${rel}`, buf, {
      access: "private",
      contentType: MIME[ext] || "application/octet-stream",
    });
    return stored(opts.area, rel, buf.length);
  }
  if (process.env.VERCEL) throw new Error("File uploads need Vercel Blob. Connect a Blob store to this project in Vercel.");
  const dir = path.join(UPLOAD_DIR, opts.area, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);
  const rel = [folder, name].filter(Boolean).join("/");
  return stored(opts.area, rel, buf.length);
}

function stored(area: "public" | "private", rel: string, size: number) {
  return { path: rel, url: area === "public" ? `/media/${rel}` : `private:${rel}`, size };
}

/** Reads a stored upload from Vercel Blob or local disk. Returns null when it does not exist. */
export async function readUpload(area: "public" | "private", rel: string): Promise<BodyInit | null> {
  const full = resolveUpload(area, rel);
  if (!full) return null;
  if (blobEnabled()) {
    const key = path.relative(UPLOAD_DIR, full).split(path.sep).join("/");
    const found = await get(key, { access: "private" });
    return found?.stream ?? null;
  }
  try {
    return new Uint8Array(await fs.readFile(full));
  } catch {
    return null;
  }
}

/** Resolves a stored relative path safely inside an upload area (no ../ escapes). */
export function resolveUpload(area: "public" | "private", rel: string) {
  const root = path.join(UPLOAD_DIR, area);
  const full = path.resolve(root, rel);
  if (!full.startsWith(root + path.sep)) return null;
  return full;
}

/** Deletes a stored upload, whether it is in Vercel Blob or on local disk. */
export async function deleteUpload(stored: string) {
  if (!stored || /^https?:\/\//.test(stored)) return;
  try {
    const area = stored.startsWith("/media/") ? "public" : "private";
    const rel = stored.replace(/^(\/media\/|private:)/, "");
    const full = resolveUpload(area, rel);
    if (!full) return;
    if (blobEnabled()) await del(`${area}/${rel}`);
    else await fs.unlink(full);
  } catch {
    /* already gone */
  }
}
