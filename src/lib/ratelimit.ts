import "server-only";
import { db } from "./db";

/**
 * Fixed-window rate limiter. Counts are kept in the database, so the limit is the same on every server
 * and survives restarts. Returns false once `limit` is passed.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const row = await db()
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, now() + (?::int * interval '1 second'))
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at < now() THEN excluded.reset_at ELSE rate_limits.reset_at END
       RETURNING count`,
    )
    .get(key, Math.ceil(windowMs / 1000));
  if (Math.random() < 0.02) await db().prepare("DELETE FROM rate_limits WHERE reset_at < now()").run();
  return Number(row?.count) <= limit;
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    headers.get("cf-connecting-ip") ||
    "unknown"
  );
}
