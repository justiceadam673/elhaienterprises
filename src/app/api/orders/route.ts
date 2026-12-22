import { createOrder, getOrder, notifyOrderPlaced, orderAccessToken, OrderError, paystackEnabled, paystackInitialize, PriceChangedError } from "@/lib/commerce";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { firstError, fieldErrors, orderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  if (!(await rateLimit(`order:${ip}`, 6, 10 * 60_000))) {
    return Response.json({ error: "Too many orders from this connection. Please wait a few minutes." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  if (!body || body.website) return Response.json({ error: "Invalid request." }, { status: 400 });

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: firstError(parsed.error), fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const input = parsed.data;
  if (input.paymentMethod === "paystack") {
    if (!paystackEnabled()) return Response.json({ error: "Card payment is not available yet. Please choose bank transfer." }, { status: 422 });
    if (!input.email) return Response.json({ error: "An email address is needed for card payment.", fields: { email: "Enter your email for the payment receipt" } }, { status: 422 });
  }

  try {
    const created = await createOrder(input);
    const order = (await getOrder({ id: created.id }))!;
    await notifyOrderPlaced(order);
    const token = await orderAccessToken(order.ref);
    let redirect = `/orders/${order.ref}?t=${token}&new=1`;
    if (input.paymentMethod === "paystack") {
      try {
        redirect = await paystackInitialize(order);
      } catch (error) {
        console.error("[paystack] init failed", error);
        redirect = `/orders/${order.ref}?t=${token}&new=1&payfail=1`;
      }
    }
    return Response.json({ ok: true, ref: order.ref, total: order.totalKobo, redirect });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message, code: error instanceof PriceChangedError ? "price_changed" : "unavailable" }, { status: 409 });
    console.error("[orders] create failed", error);
    return Response.json({ error: "We couldn't place your order. Please try again or contact us." }, { status: 500 });
  }
}
