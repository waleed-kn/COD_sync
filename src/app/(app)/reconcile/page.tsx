import { requireUser } from "@/modules/auth";
import { listSettlements, ReconcileView } from "@/modules/reconciliation";
import { processSettlementAction } from "./actions";

function formatSettlementDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function ReconcilePage() {
  const user = await requireUser();
  const settlements = await listSettlements(user.id, 10);

  const recentReconciliations = settlements.map((s) => ({
    id: s.id,
    fileName: s.fileName,
    dateLabel: formatSettlementDate(s.uploadedAt),
    totalRows: s.totalRows,
    matchedCount: s.counts.MATCHED,
    matchedPkr: s.totals.MATCHED,
    unmatchedCount: s.counts.UNMATCHED,
    unmatchedPkr: s.totals.UNMATCHED,
    mismatchCount: s.counts.AMOUNT_MISMATCH,
    mismatchPkr: s.totals.AMOUNT_MISMATCH,
  }));

  return (
    <ReconcileView
      recentReconciliations={recentReconciliations}
      processAction={processSettlementAction}
    />
  );
}
