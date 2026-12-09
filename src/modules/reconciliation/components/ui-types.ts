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

export interface UiColumnMapping {
  trackingColumn: string;
  amountColumn: string;
  orderRefColumn: string;
  dateColumn: string;
}

export const SAMPLE_SETTLEMENT_CSV_CONTENT = [
  "Tracking number,Amount,Order number,Settlement date",
  "TCS-8841201,2800,#ORD-1048,2026-12-09",
  "PEX-4429104,4200,#ORD-1047,2026-12-09",
  "LEO-9921088,1950,#ORD-1046,2026-12-08",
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
