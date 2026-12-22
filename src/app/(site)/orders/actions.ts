"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getOrder, orderAccessToken, OrderError, paystackEnabled, paystackInitialize, phonesMatch, settlePendingPayments, validOrderToken } from "@/lib/commerce";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function trackOrder(_prev: { error: string } | null, formData: FormData) {
  const ip = clientIp(await headers());
  if (!(await rateLimit(`track:${ip}`, 10, 10 * 60_000))) return { error: "Too many attempts. Please wait a few minutes." };
  const ref = String(formData.get("ref") || "").trim().toUpperCase();
  const phone = String(formData.get("phone") || "");
  const order = /^ELH-\d{6}-[A-Z0-9]{5}$/.test(ref) ? await getOrder({ ref }) : null;
  if (!order || !phonesMatch(order.phone, phone)) {
    return { error: "We couldn't find an order with that number and phone. Check both and try again." };
  }
  redirect(`/orders/${order.ref}?t=${await orderAccessToken(order.ref)}`);
}

/** Starts a new card payment for whatever is still owed on an order. */
export async function payOrder(_prev: { error: string } | null, formData: FormData): Promise<{ error: string } | null> {
  const ip = clientIp(await headers());
  if (!(await rateLimit(`pay:${ip}`, 10, 10 * 60_000))) return { error: "Too many attempts. Please wait a few minutes." };
  const ref = String(formData.get("ref") || "");
  const token = String(formData.get("token") || "");
  if (!paystackEnabled() || !(await validOrderToken(ref, token))) return { error: "Online payment is not available for this order. Please contact us." };
  let next: string;
  try {
    const found = await getOrder({ ref });
    if (!found || found.status === "cancelled") return { error: "This order can no longer be paid online. Please contact us." };
    await settlePendingPayments(found.id);
    const order = (await getOrder({ ref }))!;
    next = order.balanceKobo > 0 ? await paystackInitialize(order) : `/orders/${ref}?t=${token}&paid=1`;
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    console.error("[paystack] pay again failed", error);
    return { error: "We couldn't start the payment. Please try again, or pay by bank transfer." };
  }
  redirect(next);
}
