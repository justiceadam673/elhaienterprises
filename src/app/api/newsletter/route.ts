import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function POST(request: Request) {
  if (!rateLimit(`nl:${clientIp(request.headers)}`, 5, 10 * 60_000)) {
    return Response.json({ error: "Too many attempts. Please try later." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  if (body.website) return Response.json({ ok: true });
  const parsed = z.string().trim().toLowerCase().email().max(160).safeParse(body.email);
  if (!parsed.success) return Response.json({ error: "Please enter a valid email address." }, { status: 422 });
  await db().prepare("INSERT INTO newsletter (email) VALUES (?) ON CONFLICT (email) DO NOTHING").run(parsed.data);
  return Response.json({ ok: true });
}
