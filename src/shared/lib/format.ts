const pkrNumberFormatter = new Intl.NumberFormat("en-PK");

const pkShortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
});

const pkNumericDayFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
});

const pkFullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const pkDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatNumberPk(value: number): string {
  return pkrNumberFormatter.format(value);
}

export function formatPkr(amount: number): string {
  return `PKR ${pkrNumberFormatter.format(amount)}`;
}

/** e.g. "09 Dec" in Asia/Karachi */
export function formatPkShortDate(date: Date): string {
  return pkShortDateFormatter.format(date);
}

/** e.g. "9 Dec" in Asia/Karachi (compact chart tick label) */
export function formatPkChartDate(date: Date): string {
  return pkNumericDayFormatter.format(date);
}

/** e.g. "09 Dec 2026" in Asia/Karachi */
export function formatPkFullDate(date: Date): string {
  return pkFullDateFormatter.format(date);
}

/** e.g. "09 Dec 2026, 14:30" in Asia/Karachi */
export function formatPkDateTime(date: Date): string {
  return pkDateTimeFormatter.format(date);
}
