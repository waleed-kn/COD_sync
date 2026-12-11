import {
  ExternalServiceError,
  QuotaExceededError,
  ValidationError,
} from "@/shared/lib/errors";
import { zodFieldErrors } from "@/shared/lib/zod";
import { extractWithProviders } from "./providers";
import {
  DAILY_LIMIT,
  nextResetAt,
  remainingCredits,
  startOfPakistanDay,
} from "./quota";
import { countExtractionsSince, recordExtraction } from "./repository";
import {
  extractChatInputSchema,
  rawExtractionSchema,
  toDraftResult,
} from "./schemas";
import type { ExtractedFieldKey, ExtractedOrderFields } from "./types";

export interface QuotaStatus {
  used: number;
  remaining: number;
  limit: number;
  resetAt: string;
}

export interface ExtractOrderResult {
  draft: ExtractedOrderFields;
  missingFields: ExtractedFieldKey[];
  creditsLeft: number;
}

function parseJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export async function getRemainingQuota(
  userId: string,
  now: Date = new Date()
): Promise<QuotaStatus> {
  const dayStart = startOfPakistanDay(now);
  const used = await countExtractionsSince(userId, dayStart);
  return {
    used,
    remaining: remainingCredits(used),
    limit: DAILY_LIMIT,
    resetAt: nextResetAt(now).toISOString(),
  };
}

export async function extractOrderFromChat(
  userId: string,
  chatText: string,
  now: Date = new Date()
): Promise<ExtractOrderResult> {
  const inputCheck = extractChatInputSchema.safeParse({ chatText });
  if (!inputCheck.success) {
    throw new ValidationError(
      inputCheck.error.issues[0]?.message ?? "Please paste a valid chat message.",
      zodFieldErrors(inputCheck.error)
    );
  }

  const dayStart = startOfPakistanDay(now);
  const usedToday = await countExtractionsSince(userId, dayStart);
  if (usedToday >= DAILY_LIMIT) {
    throw new QuotaExceededError(
      "Daily AI credits exhausted (0 left). Your quota resets at midnight PKT."
    );
  }

  const startedAt = Date.now();
  let providerName = "none";

  try {
    const providerResult = await extractWithProviders(inputCheck.data.chatText);
    providerName = providerResult.provider;

    let json: unknown;
    try {
      json = parseJsonObject(providerResult.rawText);
    } catch {
      await recordExtraction(userId, {
        provider: providerName,
        success: false,
        latencyMs: Date.now() - startedAt,
      });
      throw new ExternalServiceError(
        "Could not read this chat. You can try again or fill the form manually."
      );
    }

    const validated = rawExtractionSchema.safeParse(json);
    if (!validated.success) {
      await recordExtraction(userId, {
        provider: providerName,
        success: false,
        latencyMs: Date.now() - startedAt,
      });
      throw new ExternalServiceError(
        "Could not read this chat. You can try again or fill the form manually."
      );
    }

    const { draft, missingFields } = toDraftResult(validated.data);

    await recordExtraction(userId, {
      provider: providerName,
      success: true,
      latencyMs: Date.now() - startedAt,
    });

    return {
      draft,
      missingFields,
      creditsLeft: remainingCredits(usedToday + 1),
    };
  } catch (error) {
    if (error instanceof ExternalServiceError) {
      if (providerName === "none") {
        await recordExtraction(userId, {
          provider: "unavailable",
          success: false,
          latencyMs: Date.now() - startedAt,
        }).catch(() => {
          // Best-effort telemetry; never mask the primary error
        });
      }
      throw error;
    }
    throw error;
  }
}
