import { getCurrentUser } from "@/lib/auth";
import { ENQUIRY_TYPES } from "@/lib/commerce";
import { db } from "@/lib/db";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "";
  const status = url.searchParams.get("status") || "";
  const where: string[] = [];
  const args: string[] = [];
  if (type) {
    where.push("type = ?");
    args.push(type);
  }
  if (status) {
    where.push("status = ?");
    args.push(status);
  }
  const rows = await db()
    .prepare(`SELECT * FROM enquiries ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC`)
    .all(...args) as Record<string, unknown>[];
  const cols = ["id", "created_at", "type", "status", "name", "phone", "email", "business_name", "customer_type", "state", "city", "product_interest", "quantity", "message", "source", "admin_notes"];
  const csv = [
    cols.join(","),
    ...rows.map((r) => cols.map((c) => cell(c === "type" ? ENQUIRY_TYPES[String(r.type)] ?? r.type : r[c])).join(",")),
  ].join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
