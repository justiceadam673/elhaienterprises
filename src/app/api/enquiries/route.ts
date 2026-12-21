import { createEnquiry } from "@/lib/commerce";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { saveUpload } from "@/lib/uploads";
import { enquirySchema, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  if (!(await rateLimit(`enq:${ip}`, 8, 10 * 60_000))) {
    return Response.json({ error: "Too many requests. Please wait a few minutes and try again." }, { status: 429 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form submission." }, { status: 400 });
  }
  // Spam traps: hidden field filled in, or submitted inhumanly fast.
  if (String(form.get("website") || "") || Number(form.get("elapsed") || 99999) < 1500) {
    return Response.json({ ok: true, id: 0 });
  }
  const raw = Object.fromEntries(
    ["type", "name", "phone", "email", "state", "city", "customerType", "businessName", "productInterest", "quantity", "message", "source"].map(
      (k) => [k, typeof form.get(k) === "string" ? String(form.get(k)) : undefined],
    ),
  );
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const input = parsed.data;
  if (input.type === "dealer" && !input.businessName) {
    return Response.json({ error: "Please add your business name.", fields: { businessName: "Enter your business name" } }, { status: 422 });
  }
  if (["quote", "calculator", "dealer"].includes(input.type) && !input.state) {
    return Response.json({ error: "Please choose your state.", fields: { state: "Choose your state" } }, { status: 422 });
  }

  let attachment = "";
  const file = form.get("attachment");
  if (file instanceof File && file.size > 0) {
    try {
      const saved = await saveUpload(file, { area: "private", kind: "document", maxBytes: 4 * 1024 * 1024, folder: "enquiries" });
      attachment = saved.path;
    } catch (error) {
      return Response.json({ error: (error as Error).message, fields: { attachment: (error as Error).message } }, { status: 422 });
    }
  }

  const id = await createEnquiry(input, attachment);
  return Response.json({ ok: true, id });
}
