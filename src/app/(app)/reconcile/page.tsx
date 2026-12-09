import { requireUser } from "@/modules/auth";
import { ReconcileView } from "@/modules/reconciliation";

export default async function ReconcilePage() {
  await requireUser();

  return <ReconcileView recentReconciliations={[]} />;
}
