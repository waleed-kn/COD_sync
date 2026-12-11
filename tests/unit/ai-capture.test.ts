import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DAILY_LIMIT,
  nextResetAt,
  remainingCredits,
} from "@/modules/ai-capture/quota";
import {
  extractChatInputSchema,
  parseExtractedAmount,
  rawExtractionSchema,
  toDraftResult,
} from "@/modules/ai-capture/schemas";
import {
  extractOrderFromChat,
  getRemainingQuota,
} from "@/modules/ai-capture/service";
import {
  ExternalServiceError,
  QuotaExceededError,
  ValidationError,
} from "@/shared/lib/errors";

vi.mock("@/modules/ai-capture/repository", () => ({
  countExtractionsSince: vi.fn(),
  recordExtraction: vi.fn(),
}));

vi.mock("@/modules/ai-capture/providers", () => ({
  extractWithProviders: vi.fn(),
}));

import * as providers from "@/modules/ai-capture/providers";
import * as repository from "@/modules/ai-capture/repository";

const mockCount = vi.mocked(repository.countExtractionsSince);
const mockRecord = vi.mocked(repository.recordExtraction);
const mockExtract = vi.mocked(providers.extractWithProviders);

describe("ai-capture quota", () => {
  it("uses 50 per Pakistan day and never goes negative", () => {
    expect(DAILY_LIMIT).toBe(50);
    expect(remainingCredits(0)).toBe(50);
    expect(remainingCredits(12)).toBe(38);
    expect(remainingCredits(50)).toBe(0);
    expect(remainingCredits(75)).toBe(0);
  });

  it("computes nextResetAt as next PKT midnight", () => {
    const now = new Date("2026-12-09T10:00:00.000Z"); // 15:00 PKT on Dec 9
    expect(nextResetAt(now).toISOString()).toBe("2026-12-09T19:00:00.000Z");
  });
});

describe("ai-capture schemas", () => {
  it("validates chat length bounds", () => {
    expect(extractChatInputSchema.safeParse({ chatText: "hi" }).success).toBe(
      false
    );
    expect(
      extractChatInputSchema.safeParse({ chatText: "a".repeat(3001) }).success
    ).toBe(false);
    expect(
      extractChatInputSchema.safeParse({
        chatText: "Ali Raza, 0301 2345678, Black T-Shirt 1950",
      }).success
    ).toBe(true);
  });

  it("parses Pakistani currency formats cleanly", () => {
    expect(parseExtractedAmount(1950)).toBe(1950);
    expect(parseExtractedAmount("1,950")).toBe(1950);
    expect(parseExtractedAmount("Rs. 1,950/-")).toBe(1950);
    expect(parseExtractedAmount("PKR 2800")).toBe(2800);
    expect(parseExtractedAmount("2.5k")).toBe(2500);
    expect(parseExtractedAmount(0)).toBeNull();
    expect(parseExtractedAmount(-500)).toBeNull();
    expect(parseExtractedAmount("unknown")).toBeNull();
  });

  it("normalizes phone and marks missing fields without inventing values", () => {
    const parsed = rawExtractionSchema.parse({
      customerName: "Ali Raza",
      phone: "0301 2345678",
      address: "N/A",
      product: "Black T-Shirt (L)",
      quantity: 2,
      totalAmount: null,
    });

    const { draft, missingFields } = toDraftResult(parsed);
    expect(draft).toEqual({
      customerName: "Ali Raza",
      phone: "923012345678",
      address: "",
      product: "Black T-Shirt (L)",
      quantity: "2",
      amountPkr: "",
    });
    expect(missingFields).toEqual(["address", "amountPkr"]);
  });
});

describe("ai-capture service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRecord.mockResolvedValue(undefined);
  });

  it("returns remaining quota for the seller", async () => {
    mockCount.mockResolvedValueOnce(14);
    const quota = await getRemainingQuota(
      "user_1",
      new Date("2026-12-09T10:00:00.000Z")
    );
    expect(quota).toEqual({
      used: 14,
      remaining: 36,
      limit: 50,
      resetAt: "2026-12-09T19:00:00.000Z",
    });
    expect(mockCount).toHaveBeenCalledWith(
      "user_1",
      new Date("2026-12-08T19:00:00.000Z")
    );
  });

  it("rejects empty/short chat before checking quota", async () => {
    await expect(extractOrderFromChat("user_1", "hi")).rejects.toBeInstanceOf(
      ValidationError
    );
    expect(mockCount).not.toHaveBeenCalled();
    expect(mockExtract).not.toHaveBeenCalled();
  });

  it("enforces daily quota before calling any LLM provider", async () => {
    mockCount.mockResolvedValueOnce(50);

    await expect(
      extractOrderFromChat(
        "user_1",
        "Assalam o Alaikum, Ali Raza 03012345678 Black T-Shirt 1950"
      )
    ).rejects.toBeInstanceOf(QuotaExceededError);

    expect(mockExtract).not.toHaveBeenCalled();
    expect(mockRecord).not.toHaveBeenCalled();
  });

  it("extracts fields, strips markdown fences, and records telemetry without chat text", async () => {
    mockCount.mockResolvedValueOnce(4);
    mockExtract.mockResolvedValueOnce({
      provider: "groq",
      rawText:
        '```json\n{"customerName":"Ali Raza","phone":"0301-2345678","address":"House 12, Phase 6, Hayatabad, Peshawar","product":"Black Cotton T-Shirt (L)","quantity":1,"totalAmount":1950}\n```',
    });

    const result = await extractOrderFromChat(
      "user_1",
      "Assalam o Alaikum! Mujhe 1 black cotton t-shirt chahiye..."
    );

    expect(result.draft).toEqual({
      customerName: "Ali Raza",
      phone: "923012345678",
      address: "House 12, Phase 6, Hayatabad, Peshawar",
      product: "Black Cotton T-Shirt (L)",
      quantity: "1",
      amountPkr: "1950",
    });
    expect(result.missingFields).toEqual([]);
    expect(result.creditsLeft).toBe(45);
    expect(mockRecord).toHaveBeenCalledWith(
      "user_1",
      expect.objectContaining({
        provider: "groq",
        success: true,
      })
    );
  });

  it("records failure and throws ExternalServiceError when LLM returns invalid JSON", async () => {
    mockCount.mockResolvedValueOnce(0);
    mockExtract.mockResolvedValueOnce({
      provider: "groq",
      rawText: "Sorry, I cannot help with that.",
    });

    await expect(
      extractOrderFromChat(
        "user_1",
        "Assalam o Alaikum, send 1 black shirt to Hayatabad"
      )
    ).rejects.toBeInstanceOf(ExternalServiceError);

    expect(mockRecord).toHaveBeenCalledWith(
      "user_1",
      expect.objectContaining({
        provider: "groq",
        success: false,
      })
    );
  });
});
