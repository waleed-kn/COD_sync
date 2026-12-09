const TRACKING_CANDIDATES = [
  "trackingnumber",
  "trackingno",
  "tracking",
  "cnnumber",
  "cnno",
  "cn",
  "consignmentnumber",
  "consignmentno",
  "consignment",
  "awb",
  "awbnumber",
  "waybill",
] as const;

const AMOUNT_CANDIDATES = [
  "codamount",
  "cod",
  "collectedamount",
  "codcollected",
  "amount",
  "collection",
  "settlementamount",
  "invoiceamount",
  "total",
] as const;

const EXCLUDED_AMOUNT_KEYWORDS = [
  "net",
  "payable",
  "charges",
  "fee",
  "freight",
] as const;

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_.-]+/g, "");
}

function isExcludedAmountHeader(normalized: string): boolean {
  return EXCLUDED_AMOUNT_KEYWORDS.some((kw) => normalized.includes(kw));
}

export function suggestColumns(headers: readonly string[]): {
  tracking: string | null;
  amount: string | null;
} {
  const normalizedEntries = headers.map((raw) => ({
    raw,
    normalized: normalizeHeader(raw),
  }));

  let tracking: string | null = null;
  for (const candidate of TRACKING_CANDIDATES) {
    const exact = normalizedEntries.find((e) => e.normalized === candidate);
    if (exact) {
      tracking = exact.raw;
      break;
    }
  }

  let amount: string | null = null;
  for (const candidate of AMOUNT_CANDIDATES) {
    const exact = normalizedEntries.find(
      (e) =>
        e.raw !== tracking &&
        e.normalized === candidate &&
        !isExcludedAmountHeader(e.normalized)
    );
    if (exact) {
      amount = exact.raw;
      break;
    }
  }

  return { tracking, amount };
}
