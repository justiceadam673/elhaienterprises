import crypto from "node:crypto";
import { runBackup } from "@/lib/backup";

/** Called every night by Vercel Cron (see vercel.json), which sends CRON_SECRET. Off until that secret is set. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    return Response.json({ ok: true, ...(await runBackup()) });
  } catch (error) {
    console.error("[backup] failed", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
