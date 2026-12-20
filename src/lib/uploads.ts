import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { UPLOAD_DIR } from "./db";

/** On Vercel the disk is read-only, so files go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set. */
export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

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
    // Private files get an unguessable random name; only staff see the link.
    const blob = await put(`${opts.area}/${folder ? folder + "/" : ""}${name}`, buf, {
      access: "public",
      addRandomSuffix: true,
      contentType: MIME[ext] || "application/octet-stream",
    });
    return { path: blob.url, url: blob.url, size: buf.length };
  }
  if (process.env.VERCEL) throw new Error("File uploads need Vercel Blob. Connect a Blob store to this project in Vercel.");
  const dir = path.join(UPLOAD_DIR, opts.area, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);
  const rel = [folder, name].filter(Boolean).join("/");
  return {
    path: rel,
    url: opts.area === "public" ? `/media/${rel}` : `private:${rel}`,
    size: buf.length,
  };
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
  if (!stored) return;
  try {
    if (/^https:\/\/.+\.blob\.vercel-storage\.com\//.test(stored)) {
      if (blobEnabled()) await del(stored);
      return;
    }
    const rel = stored.startsWith("/media/") ? stored.slice(7) : stored.replace(/^private:/, "");
    const area = stored.startsWith("/media/") ? "public" : "private";
    const full = resolveUpload(area, rel);
    if (full) await fs.unlink(full);
  } catch {
    /* already gone */
  }
}
