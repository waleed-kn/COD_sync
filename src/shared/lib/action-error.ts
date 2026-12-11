import { AppError } from "./errors";
import { fail, type Result } from "./result";

const DEFAULT_GENERIC_ERROR = "Something went wrong. Please try again.";

/**
 * Centralized Server Action error handler.
 * - Converts known `AppError` subclasses into user-safe `fail(message, fieldErrors)`.
 * - Logs unexpected errors with non-PII metadata only (never logs payloads, names, phones, or tokens).
 */
export function handleActionError(
  scope: string,
  action: string,
  error: unknown,
  fallbackMessage: string = DEFAULT_GENERIC_ERROR
): Result<never> {
  if (error instanceof AppError) {
    return fail(error.message, error.fieldErrors);
  }

  console.error(`[${scope}]`, {
    action,
    errorName: error instanceof Error ? error.name : "UnknownError",
    code:
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : undefined,
  });

  return fail(fallbackMessage);
}
