export type AiProviderName = "groq" | "gemini";

export interface AiProviderResult {
  provider: AiProviderName;
  rawText: string;
}

export interface AiProvider {
  readonly name: AiProviderName;
  isConfigured(): boolean;
  extract(chatText: string): Promise<string>;
}
