export function normalizeTracking(
  input: string | null | undefined
): string | null {
  if (input == null) return null;
  const cleaned = input.replace(/\s+/g, "").toUpperCase();
  return cleaned.length > 0 ? cleaned : null;
}
