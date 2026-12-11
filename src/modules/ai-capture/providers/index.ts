import { ExternalServiceError } from "@/shared/lib/errors";
import { geminiProvider } from "./gemini";
import { groqProvider } from "./groq";
import type { AiProvider, AiProviderResult } from "./types";

const PROVIDERS: readonly AiProvider[] = [groqProvider, geminiProvider];

export async function extractWithProviders(
  chatText: string,
  providers: readonly AiProvider[] = PROVIDERS
): Promise<AiProviderResult> {
  const configured = providers.filter((provider) => provider.isConfigured());

  if (configured.length === 0) {
    throw new ExternalServiceError(
      "AI extraction is not configured. You can fill the form manually on the right."
    );
  }

  for (const provider of configured) {
    try {
      const rawText = await provider.extract(chatText);
      return { provider: provider.name, rawText };
    } catch {
      // Try next configured provider (never log chat text or API keys)
    }
  }

  throw new ExternalServiceError(
    "Could not read this chat right now. You can try again or fill the form manually."
  );
}

export type { AiProvider, AiProviderName, AiProviderResult } from "./types";
