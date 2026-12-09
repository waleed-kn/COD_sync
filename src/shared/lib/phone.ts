export const NORMALIZED_PHONE_REGEX = /^92\d{10}$/;

export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;

  let normalized: string;

  if (digits.startsWith("0092")) {
    normalized = digits.slice(2);
  } else if (digits.startsWith("92") && digits.length === 12) {
    normalized = digits;
  } else if (digits.startsWith("0") && digits.length === 11) {
    normalized = `92${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith("3")) {
    normalized = `92${digits}`;
  } else {
    return null;
  }

  return NORMALIZED_PHONE_REGEX.test(normalized) ? normalized : null;
}
