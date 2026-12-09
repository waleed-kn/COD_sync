import { z } from "zod";
import { normalizePhone } from "@/shared/lib/phone";
import { normalizeTracking } from "@/shared/lib/tracking";

export const orderStatusSchema = z.enum([
  "PENDING",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "PAID",
]);

const optionalCourierSchema = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}, z.string().max(60, "Courier name must be 60 characters or fewer").optional());

const optionalTrackingSchema = z.preprocess((value) => {
  if (value == null) return undefined;
  if (typeof value !== "string") return value;
  const normalized = normalizeTracking(value);
  return normalized ?? undefined;
}, z.string().max(60, "Tracking number must be 60 characters or fewer").optional());

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(80, "Customer name must be 80 characters or fewer"),
  phone: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const normalized = normalizePhone(value);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid Pakistani phone number",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(300, "Address must be 300 characters or fewer"),
  product: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(120, "Product name must be 120 characters or fewer"),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(10000, "Quantity cannot exceed 10,000"),
  totalAmount: z.coerce
    .number()
    .int("Amount must be a whole number of PKR greater than 0")
    .min(1, "Amount must be a whole number of PKR greater than 0")
    .max(100000000, "Amount cannot exceed 100,000,000 PKR"),
  courierName: optionalCourierSchema,
  trackingNumber: optionalTrackingSchema,
});

export const updateOrderSchema = createOrderSchema;

const optionalSearchSchema = z.preprocess((value) => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}, z.string().max(100, "Search query is too long").optional());

const optionalStatusListSchema = z.preprocess((value) => {
  if (value == null || value === "") return undefined;
  if (Array.isArray(value)) {
    const cleaned = value
      .flatMap((entry) => String(entry).split(","))
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : undefined;
  }
  if (typeof value === "string") {
    const cleaned = value
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : undefined;
  }
  return value;
}, z.array(orderStatusSchema).optional());

export const listOrdersQuerySchema = z.object({
  q: optionalSearchSchema,
  status: optionalStatusListSchema,
  courier: optionalCourierSchema,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type OrderStatusValue = z.infer<typeof orderStatusSchema>;
export type OrderInput = z.infer<typeof createOrderSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
