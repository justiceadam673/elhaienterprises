/** Browser only. Vercel refuses any single request above 4.5 MB, so everything sent together must stay below this. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const STEPS = [
  { side: 1600, quality: 0.82 },
  { side: 1280, quality: 0.75 },
  { side: 1024, quality: 0.68 },
];
const SMALL_ENOUGH = 500 * 1024;

async function shrink(file: File, side: number, quality: number): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // not a readable image: the server explains what is wrong with it
  }
}

/** Replaces large photos in the form data with smaller copies. Returns a message if the files are still too large. */
export async function prepareUploads(fd: FormData): Promise<string> {
  const files = [...fd.entries()].filter((e): e is [string, File] => e[1] instanceof File && e[1].size > 0);
  if (!files.length) return "";
  const total = (list: [string, File][]) => list.reduce((sum, [, f]) => sum + f.size, 0);
  let ready = files;
  for (const step of STEPS) {
    ready = [];
    for (const [key, file] of files) {
      const isPhoto = /^image\/(jpeg|png|webp|avif)$/.test(file.type);
      const keep = !isPhoto || (step === STEPS[0] && file.size <= SMALL_ENOUGH);
      ready.push([key, keep ? file : await shrink(file, step.side, step.quality)]);
    }
    if (total(ready) <= MAX_UPLOAD_BYTES) break;
  }
  if (total(ready) > MAX_UPLOAD_BYTES) {
    return files.length > 1
      ? "These files are too large to send together (4 MB in total). Add some now and the rest after saving."
      : "This file is too large (4 MB at most). Please choose a smaller one.";
  }
  for (const key of new Set(files.map(([k]) => k))) fd.delete(key);
  for (const [key, file] of ready) fd.append(key, file);
  return "";
}
