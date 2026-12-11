import { ExternalServiceError } from "@/shared/lib/errors";
import { EXTRACTION_SYSTEM_PROMPT } from "../prompt";
import { fetchWithTimeoutAndRetry } from "./http";
import type { AiProvider } from "./types";

const DEFAULT_GEMINI_MODEL = "gemini-flash-latest";

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

export const geminiProvider: AiProvider = {
  name: "gemini",

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  },

  async extract(chatText: string): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new ExternalServiceError("Gemini API key is not configured.");
    }

    const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetchWithTimeoutAndRetry(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: EXTRACTION_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: chatText }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
          },
        }),
      },
      { timeoutMs: 15_000, retries: 1, backoffMs: 600 }
    );

    const payload = (await response.json()) as GeminiGenerateResponse;
    const content = payload.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content || typeof content !== "string") {
      throw new ExternalServiceError("Gemini returned an empty response.");
    }

    return content;
  },
};
