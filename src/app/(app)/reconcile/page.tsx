import { requireUser } from "@/modules/auth";
import { ReconcileView } from "@/modules/reconciliation";
import { MOCK_RECENT_RECONCILIATIONS } from "@/shared/mock/reconciliation";

export default async function ReconcilePage() {
  await requireUser();

  return (
    <ReconcileView recentReconciliations={MOCK_RECENT_RECONCILIATIONS} />
  );
}
