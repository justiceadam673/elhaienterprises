import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/ratelimit";

const emailSchema = z.string().trim().toLowerCase().email().max(160);
const tooMany = () => Response.json({ error: "Too many attempts. Please try later." }, { status: 429 });
const badEmail = () => Response.json({ error: "Please enter a valid email address." }, { status: 422 });

export async function POST(request: Request) {
  if (!(await rateLimit(`nl:${clientIp(request.headers)}`, 5, 10 * 60_000))) return tooMany();
  const body = await request.json().catch(() => ({}));
  if (body.website) return Response.json({ ok: true });
  const parsed = emailSchema.safeParse(body.email);
  if (!parsed.success) return badEmail();
  await db().prepare("INSERT INTO newsletter (email) VALUES (?) ON CONFLICT (email) DO NOTHING").run(parsed.data);
  return Response.json({ ok: true });
}

/** Unsubscribe. The answer is the same whether or not the address was on the list, so it can't be used to look people up. */
export async function DELETE(request: Request) {
  if (!(await rateLimit(`nl-off:${clientIp(request.headers)}`, 10, 10 * 60_000))) return tooMany();
  const body = await request.json().catch(() => ({}));
  const parsed = emailSchema.safeParse(body.email);
  if (!parsed.success) return badEmail();
  await db().prepare("DELETE FROM newsletter WHERE email = ?").run(parsed.data);
  return Response.json({ ok: true });
}
