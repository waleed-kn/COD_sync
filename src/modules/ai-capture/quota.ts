import { addDays, startOfPakistanDay } from "@/shared/lib/pk-date";
import { DAILY_AI_QUOTA } from "./types";

export const DAILY_LIMIT = DAILY_AI_QUOTA;

export { startOfPakistanDay };

/**
 * Returns the UTC Date of the next midnight in Asia/Karachi (UTC+5).
 */
export function nextResetAt(now: Date = new Date()): Date {
  return addDays(startOfPakistanDay(now), 1);
}

/**
 * Calculates how many AI extraction credits remain today (never negative).
 */
export function remainingCredits(usedToday: number): number {
  return Math.max(0, DAILY_LIMIT - Math.max(0, usedToday));
}
