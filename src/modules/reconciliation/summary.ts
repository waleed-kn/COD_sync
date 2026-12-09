import type { ClassifiedRow, RowStatus } from "./types";

export interface ReconciliationTotalsSummary {
  counts: Record<RowStatus, number>;
  totals: Record<RowStatus, number>;
}

export function summarize(
  rows: readonly ClassifiedRow[]
): ReconciliationTotalsSummary {
  const counts: Record<RowStatus, number> = {
    MATCHED: 0,
    UNMATCHED: 0,
    AMOUNT_MISMATCH: 0,
    DUPLICATE: 0,
  };

  const totals: Record<RowStatus, number> = {
    MATCHED: 0,
    UNMATCHED: 0,
    AMOUNT_MISMATCH: 0,
    DUPLICATE: 0,
  };

  for (const row of rows) {
    counts[row.status] += 1;
    totals[row.status] += row.amount;
  }

  return { counts, totals };
}
