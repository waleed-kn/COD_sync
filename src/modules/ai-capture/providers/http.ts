import { ExternalServiceError } from "@/shared/lib/errors";

export interface FetchRetryOptions {
  timeoutMs?: number;
  retries?: number;
  backoffMs?: number;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithTimeoutAndRetry(
  url: string,
  init: RequestInit,
  options: FetchRetryOptions = {}
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 15_000;
  const retries = options.retries ?? 1;
  const backoffMs = options.backoffMs ?? 600;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.ok) {
        return response;
      }

      if (attempt < retries && isRetryableStatus(response.status)) {
        await sleep(backoffMs * (attempt + 1));
        continue;
      }

      throw new ExternalServiceError(
        `AI provider returned HTTP ${response.status}.`
      );
    } catch (error) {
      clearTimeout(timer);
      lastError = error;

      if (error instanceof ExternalServiceError) {
        throw error;
      }

      if (attempt < retries) {
        await sleep(backoffMs * (attempt + 1));
        continue;
      }
    }
  }

  throw new ExternalServiceError(
    lastError instanceof Error && lastError.name === "AbortError"
      ? "AI provider timed out."
      : "AI provider request failed."
  );
}
