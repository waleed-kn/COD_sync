export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function fail(
  error: string,
  fieldErrors?: Record<string, string[]>
): Result<never> {
  if (fieldErrors) {
    return { ok: false, error, fieldErrors };
  }
  return { ok: false, error };
}
