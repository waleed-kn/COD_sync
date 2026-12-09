import { addDays, startOfPakistanDay } from "@/shared/lib/pk-date";
import type { RangeKey } from "./types";

const RANGE_DAYS: Record<RangeKey, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export interface ResolvedRange {
  days: number;
  from: Date;
  to: Date;
  prevFrom: Date;
  prevTo: Date;
}

export function parseRange(input: unknown): RangeKey {
  if (input === "7d" || input === "30d" || input === "90d") {
    return input;
  }
  return "30d";
}

export function resolveRange(
  range: RangeKey,
  now: Date = new Date()
): ResolvedRange {
  const days = RANGE_DAYS[range];
  const today = startOfPakistanDay(now);
  const to = addDays(today, 1); // exclusive end of current Pakistan day
  const from = addDays(to, -days);
  const prevTo = from;
  const prevFrom = addDays(from, -days);

  return {
    days,
    from,
    to,
    prevFrom,
    prevTo,
  };
}
