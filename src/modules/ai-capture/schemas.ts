import { z } from "zod";
import { normalizePhone } from "@/shared/lib/phone";
import {
  MAX_CHAT_CHARS,
  type ExtractedFieldKey,
  type ExtractedOrderFields,
} from "./types";

export const extractChatInputSchema = z.object({
  chatText: z
    .string()
    .trim()
    .min(5, "Please paste a customer chat message.")
    .max(
      MAX_CHAT_CHARS,
      `Chat message cannot exceed ${MAX_CHAT_CHARS.toLocaleString("en-PK")} characters.`
    ),
});

export type ExtractChatInput = z.infer<typeof extractChatInputSchema>;

function parseOptionalText(value: unknown, maxLen: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (
    lower === "null" ||
    lower === "n/a" ||
    lower === "none" ||
    lower === "unknown" ||
    lower === "not provided" ||
    lower === "not found"
  ) {
    return null;
  }
  return trimmed.slice(0, maxLen);
}

function parseOptionalPhone(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  return normalizePhone(String(value));
}

function parseOptionalQuantity(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const raw = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(raw)) return null;
  const intVal = Math.trunc(raw);
  if (intVal !== raw || intVal < 1 || intVal > 10_000) return null;
  return intVal;
}

export function parseExtractedAmount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value <= 0 || value > 100_000_000) {
      return null;
    }
    return Math.round(value);
  }
  if (typeof value !== "string") return null;

  const cleaned = value
    .trim()
    .replace(/pkr|rs\.?|\/-|rupees?/gi, "")
    .replace(/,/g, "")
    .trim();

  if (!cleaned) return null;

  // Handle shorthand like "2.5k" or "3k"
  const kMatch = /^(\d+(?:\.\d+)?)\s*k$/i.exec(cleaned);
  if (kMatch) {
    const val = Math.round(Number(kMatch[1]) * 1000);
    return val > 0 && val <= 100_000_000 ? val : null;
  }

  const numMatch = /^(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!numMatch) return null;

  const whole = Number(numMatch[1]);
  if (!Number.isFinite(whole) || whole <= 0 || whole > 100_000_000) return null;
  return whole;
}

export const rawExtractionSchema = z
  .object({
    customerName: z.unknown().optional(),
    phone: z.unknown().optional(),
    address: z.unknown().optional(),
    product: z.unknown().optional(),
    quantity: z.unknown().optional(),
    totalAmount: z.unknown().optional(),
  })
  .transform((raw) => ({
    customerName: parseOptionalText(raw.customerName, 80),
    phone: parseOptionalPhone(raw.phone),
    address: parseOptionalText(raw.address, 300),
    product: parseOptionalText(raw.product, 120),
    quantity: parseOptionalQuantity(raw.quantity),
    totalAmount: parseExtractedAmount(raw.totalAmount),
  }));

export type RawExtraction = z.infer<typeof rawExtractionSchema>;

export interface ExtractionDraftResult {
  draft: ExtractedOrderFields;
  missingFields: ExtractedFieldKey[];
}

export function toDraftResult(parsed: RawExtraction): ExtractionDraftResult {
  const draft: ExtractedOrderFields = {
    customerName: parsed.customerName ?? "",
    phone: parsed.phone ?? "",
    address: parsed.address ?? "",
    product: parsed.product ?? "",
    quantity: parsed.quantity !== null ? String(parsed.quantity) : "1",
    amountPkr: parsed.totalAmount !== null ? String(parsed.totalAmount) : "",
  };

  const missingFields: ExtractedFieldKey[] = [];
  if (!draft.customerName) missingFields.push("customerName");
  if (!draft.phone) missingFields.push("phone");
  if (!draft.address) missingFields.push("address");
  if (!draft.product) missingFields.push("product");
  if (!draft.amountPkr) missingFields.push("amountPkr");

  return { draft, missingFields };
}
