import { redirect } from "next/navigation";
import { orderAccessToken, paystackVerify } from "@/lib/commerce";

/** Paystack sends the customer back here after paying. We verify with Paystack before showing the order. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref") || "";
  const result = await paystackVerify(reference).catch((error) => {
    console.error("[paystack] verify failed", error);
    return null;
  });
  if (!result) redirect("/orders/track?payment=unknown");
  const { order, success } = result;
  redirect(`/orders/${order.ref}?t=${await orderAccessToken(order.ref)}${success ? "&paid=1" : "&payfail=1"}`);
}
