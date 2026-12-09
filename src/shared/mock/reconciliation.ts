import type { StepItem } from "@/shared/components/ui";

export const MAX_SETTLEMENT_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_SETTLEMENT_ROWS = 2000;

export const RECONCILE_STEPS: StepItem[] = [
  { id: "upload", label: "Upload CSV" },
  { id: "map", label: "Map Columns" },
  { id: "review", label: "Process & Review" },
];

export type ReconciliationRowStatus =
  | "MATCHED"
  | "UNMATCHED"
  | "AMOUNT_MISMATCH"
  | "DUPLICATE";

export interface ReconciliationRowItem {
  id: string;
  rowNumber: number;
  trackingNumber: string;
  settlementAmountPkr: number;
  orderAmountPkr: number | null;
  customerName: string | null;
  orderNo: string | null;
  status: ReconciliationRowStatus;
}

export interface ReconciliationSummary {
  totalRows: number;
  matchedCount: number;
  matchedPkr: number;
  unmatchedCount: number;
  unmatchedPkr: number;
  mismatchCount: number;
  mismatchPkr: number;
  duplicateCount: number;
}

export interface ReconciliationResultData {
  fileName: string;
  summary: ReconciliationSummary;
  rows: ReconciliationRowItem[];
}

export interface RecentReconciliationItem {
  id: string;
  fileName: string;
  dateLabel: string;
  totalRows: number;
  matchedCount: number;
  matchedPkr: number;
  unmatchedCount: number;
  unmatchedPkr: number;
  mismatchCount: number;
  mismatchPkr: number;
}

export const MOCK_RECENT_RECONCILIATIONS: RecentReconciliationItem[] = [
  {
    id: "set-dec-09",
    fileName: "settlement_dec_2026.csv",
    dateLabel: "09 Dec 2026",
    totalRows: 48,
    matchedCount: 42,
    matchedPkr: 152600,
    unmatchedCount: 5,
    unmatchedPkr: 12400,
    mismatchCount: 3,
    mismatchPkr: 8750,
  },
  {
    id: "set-dec-02",
    fileName: "postex_weekly_02dec.csv",
    dateLabel: "02 Dec 2026",
    totalRows: 31,
    matchedCount: 29,
    matchedPkr: 98400,
    unmatchedCount: 2,
    unmatchedPkr: 4600,
    mismatchCount: 0,
    mismatchPkr: 0,
  },
  {
    id: "set-nov-25",
    fileName: "tcs_cod_payout_nov25.csv",
    dateLabel: "25 Nov 2026",
    totalRows: 24,
    matchedCount: 22,
    matchedPkr: 74200,
    unmatchedCount: 1,
    unmatchedPkr: 2100,
    mismatchCount: 1,
    mismatchPkr: 3400,
  },
];

// Mock seller orders keyed by normalized tracking number for the mock matcher
const MOCK_ORDERS_BY_TRACKING: Record<
  string,
  { orderNo: string; customerName: string; amountPkr: number }
> = {
  "TCS-8841201": { orderNo: "#ORD-1048", customerName: "Ayesha Khan", amountPkr: 2800 },
  "PEX-4429104": { orderNo: "#ORD-1047", customerName: "Usman Ali", amountPkr: 4200 },
  "LEO-9921088": { orderNo: "#ORD-1046", customerName: "Sara Malik", amountPkr: 1950 },
  "TCS-8841189": { orderNo: "#ORD-1045", customerName: "Ali Raza", amountPkr: 3600 },
  "TRX-3091422": { orderNo: "#ORD-1044", customerName: "Fatima Noor", amountPkr: 2300 },
  "PEX-4428990": { orderNo: "#ORD-1043", customerName: "Bilal Ahmed", amountPkr: 5200 },
  "LEO-9920814": { orderNo: "#ORD-1042", customerName: "Zainab Shah", amountPkr: 1750 },
  "TCS-8840977": { orderNo: "#ORD-1041", customerName: "Hassan Javed", amountPkr: 2100 },
};

export const SAMPLE_SETTLEMENT_CSV_CONTENT = [
  "Tracking number,Amount,Order number,Settlement date",
  "TCS-8841201,2800,#ORD-1048,2026-12-09",
  "PEX-4429104,4200,#ORD-1047,2026-12-09",
  "LEO-9921088,1950,#ORD-1046,2026-12-08",
  "TCS-8841189,3400,#ORD-1045,2026-12-08",
  "PEX-4428990,5200,#ORD-1043,2026-12-07",
  "LEO-9920814,1750,#ORD-1042,2026-12-06",
  "TCS-9990001,2900,#ORD-9991,2026-12-06",
  "TCS-8841201,2800,#ORD-1048,2026-12-09",
].join("\n");

export function guessHeaderColumn(
  headers: string[],
  keywords: string[]
): string {
  for (const kw of keywords) {
    const match = headers.find((h) => h.toLowerCase().includes(kw));
    if (match) return match;
  }
  return "";
}

export interface ColumnMapping {
  trackingColumn: string;
  amountColumn: string;
  orderRefColumn: string;
  dateColumn: string;
}

export async function mockRunReconciliation(
  fileName: string,
  parsedRows: Array<Record<string, string>>,
  mapping: ColumnMapping
): Promise<ReconciliationResultData> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const seenTrackings = new Set<string>();
  const rows: ReconciliationRowItem[] = [];

  let matchedCount = 0;
  let matchedPkr = 0;
  let unmatchedCount = 0;
  let unmatchedPkr = 0;
  let mismatchCount = 0;
  let mismatchPkr = 0;
  let duplicateCount = 0;

  parsedRows.forEach((raw, idx) => {
    const tracking = (raw[mapping.trackingColumn] ?? "").trim().toUpperCase();
    const rawAmount = (raw[mapping.amountColumn] ?? "")
      .replace(/[^\d.-]/g, "")
      .trim();
    const settlementAmount = Math.max(0, Math.round(Number(rawAmount) || 0));

    if (!tracking) {
      unmatchedCount += 1;
      unmatchedPkr += settlementAmount;
      rows.push({
        id: `row-${idx + 1}`,
        rowNumber: idx + 1,
        trackingNumber: "(blank)",
        settlementAmountPkr: settlementAmount,
        orderAmountPkr: null,
        customerName: null,
        orderNo: null,
        status: "UNMATCHED",
      });
      return;
    }

    if (seenTrackings.has(tracking)) {
      duplicateCount += 1;
      const existingOrder = MOCK_ORDERS_BY_TRACKING[tracking];
      rows.push({
        id: `row-${idx + 1}`,
        rowNumber: idx + 1,
        trackingNumber: tracking,
        settlementAmountPkr: settlementAmount,
        orderAmountPkr: existingOrder?.amountPkr ?? null,
        customerName: existingOrder?.customerName ?? null,
        orderNo: existingOrder?.orderNo ?? null,
        status: "DUPLICATE",
      });
      return;
    }

    seenTrackings.add(tracking);

    const matchedOrder = MOCK_ORDERS_BY_TRACKING[tracking];
    if (!matchedOrder) {
      unmatchedCount += 1;
      unmatchedPkr += settlementAmount;
      rows.push({
        id: `row-${idx + 1}`,
        rowNumber: idx + 1,
        trackingNumber: tracking,
        settlementAmountPkr: settlementAmount,
        orderAmountPkr: null,
        customerName: null,
        orderNo: null,
        status: "UNMATCHED",
      });
      return;
    }

    if (matchedOrder.amountPkr === settlementAmount) {
      matchedCount += 1;
      matchedPkr += settlementAmount;
      rows.push({
        id: `row-${idx + 1}`,
        rowNumber: idx + 1,
        trackingNumber: tracking,
        settlementAmountPkr: settlementAmount,
        orderAmountPkr: matchedOrder.amountPkr,
        customerName: matchedOrder.customerName,
        orderNo: matchedOrder.orderNo,
        status: "MATCHED",
      });
    } else {
      mismatchCount += 1;
      mismatchPkr += settlementAmount;
      rows.push({
        id: `row-${idx + 1}`,
        rowNumber: idx + 1,
        trackingNumber: tracking,
        settlementAmountPkr: settlementAmount,
        orderAmountPkr: matchedOrder.amountPkr,
        customerName: matchedOrder.customerName,
        orderNo: matchedOrder.orderNo,
        status: "AMOUNT_MISMATCH",
      });
    }
  });

  return {
    fileName,
    summary: {
      totalRows: rows.length,
      matchedCount,
      matchedPkr,
      unmatchedCount,
      unmatchedPkr,
      mismatchCount,
      mismatchPkr,
      duplicateCount,
    },
    rows,
  };
}
