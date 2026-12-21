import { z } from "zod";
import { CUSTOMER_TYPES, NIGERIAN_STATES } from "./nigeria";

const phone = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(20)
  .regex(/^[+\d][\d\s()-]{6,}$/, "Enter a valid phone number");
const optionalEmail = z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(160)]);
const state = z.enum(NIGERIAN_STATES, { message: "Choose your state" });
const text = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  type: z.enum(["quote", "contact", "dealer", "calculator", "consultation"]),
  name: z.string().trim().min(2, "Enter your name").max(120),
  phone,
  email: optionalEmail.default(""),
  state: z.union([z.literal(""), state]).default(""),
  city: text(80).default(""),
  customerType: z.union([z.literal(""), z.enum(CUSTOMER_TYPES)]).default(""),
  businessName: text(160).default(""),
  productInterest: text(300).default(""),
  quantity: text(60).default(""),
  message: text(4000).default(""),
  source: text(300).default(""),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const orderSchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), qty: z.number().int().min(1).max(500) }))
    .min(1, "Your cart is empty")
    .max(50),
  name: z.string().trim().min(2, "Enter your full name").max(120),
  phone,
  email: optionalEmail.default(""),
  customerType: z.union([z.literal(""), z.enum(CUSTOMER_TYPES)]).default(""),
  state,
  city: z.string().trim().min(2, "Enter your city or town").max(80),
  address: z.string().trim().min(5, "Enter a delivery address").max(400),
  notes: text(1000).default(""),
  paymentMethod: z.enum(["bank_transfer", "paystack"]),
  installation: z.boolean().default(false),
  /** The total the customer saw. The order is refused if prices have changed since. */
  expectedTotalKobo: z.number().int().nonnegative().optional(),
});
export type OrderInput = z.infer<typeof orderSchema>;

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message || "Please check the form and try again.";
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = String(i.path[0] ?? "form");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
