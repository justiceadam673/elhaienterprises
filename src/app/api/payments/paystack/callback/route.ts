import { redirect } from "next/navigation";
import { orderAccessToken, paystackVerify } from "@/lib/commerce";

/** Paystack sends the customer back here after paying. We verify with Paystack before showing the order. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref") || "";
  const order = await paystackVerify(reference).catch(() => null);
  if (!order) redirect("/orders/track?payment=unknown");
  redirect(`/orders/${order.ref}?t=${await orderAccessToken(order.ref)}${order.paymentStatus === "paid" ? "&paid=1" : "&payfail=1"}`);
}
