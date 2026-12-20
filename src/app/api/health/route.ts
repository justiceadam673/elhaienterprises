import { db } from "@/lib/db";

export async function GET() {
  let database = "ok";
  try {
    await db().prepare("SELECT 1").get();
  } catch {
    database = "error";
  }
  return Response.json(
    { status: database === "ok" ? "ok" : "degraded", database, timestamp: new Date().toISOString() },
    { status: database === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
