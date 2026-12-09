const PK_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const pkKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Karachi",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Returns the UTC Date representing 00:00:00 Asia/Karachi (UTC+5, no DST)
 * for the Pakistan calendar day containing `now`.
 */
export function startOfPakistanDay(now: Date = new Date()): Date {
  const shifted = new Date(now.getTime() + PK_OFFSET_MS);
  const utcMidnight = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate()
  );
  return new Date(utcMidnight - PK_OFFSET_MS);
}

/**
 * Adds `n` whole 24-hour days to `date`. Safe for Asia/Karachi because
 * Pakistan does not observe daylight saving time.
 */
export function addDays(date: Date, n: number): Date {
  return new Date(date.getTime() + n * DAY_MS);
}

/**
 * Formats an instant as "YYYY-MM-DD" in Asia/Karachi time.
 */
export function pkDateKey(date: Date): string {
  return pkKeyFormatter.format(date);
}

/**
 * Returns `days` consecutive "YYYY-MM-DD" Pakistan-day keys starting at
 * the Pakistan day containing `from`.
 */
export function listPkDayKeys(from: Date, days: number): string[] {
  if (days <= 0) {
    return [];
  }
  const start = startOfPakistanDay(from);
  const keys: string[] = [];
  for (let i = 0; i < days; i++) {
    keys.push(pkDateKey(addDays(start, i)));
  }
  return keys;
}
