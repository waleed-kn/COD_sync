import { ExternalServiceError } from "@/shared/lib/errors";
import { EXTRACTION_SYSTEM_PROMPT } from "../prompt";
import { fetchWithTimeoutAndRetry } from "./http";
import type { AiProvider } from "./types";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";

interface GroqChatResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
}

export const groqProvider: AiProvider = {
  name: "groq",

  isConfigured(): boolean {
    return Boolean(process.env.GROQ_API_KEY?.trim());
  },

  async extract(chatText: string): Promise<string> {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
      throw new ExternalServiceError("Groq API key is not configured.");
    }

    const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

    const response = await fetchWithTimeoutAndRetry(
      GROQ_API_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 1024,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
            { role: "user", content: chatText },
          ],
        }),
      },
      { timeoutMs: 15_000, retries: 1, backoffMs: 600 }
    );

    const payload = (await response.json()) as GroqChatResponse;
    const content = payload.choices?.[0]?.message?.content;

    if (!content || typeof content !== "string") {
      throw new ExternalServiceError("Groq returned an empty response.");
    }

    return content;
  },
};
