import {
  addAttempt,
  clearAttempts,
  countAttemptsSince,
  deleteAttemptsOlderThan,
} from "./repository";

export type ThrottleKind = "LOGIN" | "REGISTER";

const THROTTLE_LIMITS: Record<
  ThrottleKind,
  { maxAttempts: number; windowMs: number }
> = {
  LOGIN: {
    maxAttempts: 8,
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
  REGISTER: {
    maxAttempts: 10,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
};

const RETENTION_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface HeaderReader {
  get(name: string): string | null;
}

export function getClientIp(headers: HeaderReader | null | undefined): string {
  if (!headers) {
    return "unknown";
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

export function loginThrottleKey(ip: string, email: string): string {
  return `${ip}|${email.trim().toLowerCase()}`;
}

export async function isBlocked(
  kind: ThrottleKind,
  key: string,
  now: Date = new Date()
): Promise<boolean> {
  const { maxAttempts, windowMs } = THROTTLE_LIMITS[kind];
  const since = new Date(now.getTime() - windowMs);
  const count = await countAttemptsSince(kind, key, since);
  return count >= maxAttempts;
}

export async function recordFailure(
  kind: ThrottleKind,
  key: string,
  now: Date = new Date()
): Promise<void> {
  const cutoff = new Date(now.getTime() - RETENTION_MS);
  await addAttempt(kind, key);
  await deleteAttemptsOlderThan(cutoff);
}

export async function clearFailures(
  kind: ThrottleKind,
  key: string
): Promise<void> {
  await clearAttempts(kind, key);
}
