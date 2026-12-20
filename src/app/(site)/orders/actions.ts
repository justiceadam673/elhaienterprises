"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getOrder, orderAccessToken, phonesMatch } from "@/lib/commerce";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function trackOrder(_prev: { error: string } | null, formData: FormData) {
  const ip = clientIp(await headers());
  if (!rateLimit(`track:${ip}`, 10, 10 * 60_000)) return { error: "Too many attempts. Please wait a few minutes." };
  const ref = String(formData.get("ref") || "").trim().toUpperCase();
  const phone = String(formData.get("phone") || "");
  const order = /^ELH-\d{6}-[A-Z0-9]{5}$/.test(ref) ? await getOrder({ ref }) : null;
  if (!order || !phonesMatch(order.phone, phone)) {
    return { error: "We couldn't find an order with that number and phone. Check both and try again." };
  }
  redirect(`/orders/${order.ref}?t=${await orderAccessToken(order.ref)}`);
}
