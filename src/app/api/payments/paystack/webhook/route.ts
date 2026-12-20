import { paystackVerify, verifyPaystackSignature } from "@/lib/commerce";

/** Paystack server-to-server notification. Signature is checked, then the payment is re-verified with Paystack. */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyPaystackSignature(raw, request.headers.get("x-paystack-signature"))) {
    return new Response("invalid signature", { status: 401 });
  }
  try {
    const event = JSON.parse(raw) as { event: string; data?: { reference?: string } };
    if (event.event === "charge.success" && event.data?.reference) await paystackVerify(event.data.reference);
  } catch (error) {
    console.error("[paystack] webhook error", error);
  }
  return new Response("ok");
}
