import {
  createOrderAction,
  importOrdersAction,
} from "@/app/(app)/orders/actions";
import { CaptureView, getRemainingQuota } from "@/modules/ai-capture";
import { requireUser } from "@/modules/auth";
import { ImportOrdersModal, SAMPLE_CSV } from "@/modules/orders";
import { extractOrderAction } from "./actions";

export default async function CapturePage({
  searchParams,
}: {
  searchParams: Promise<{ import?: string }>;
}) {
  const user = await requireUser();
  const [params, quota] = await Promise.all([
    searchParams,
    getRemainingQuota(user.id),
  ]);
  const importOpen = params.import === "1";

  return (
    <>
      <CaptureView
        initialCredits={quota.remaining}
        extractOrderAction={extractOrderAction}
        createOrderAction={createOrderAction}
      />
      <ImportOrdersModal
        open={importOpen}
        closeHref="/capture"
        sampleCsv={SAMPLE_CSV}
        importAction={importOrdersAction}
      />
    </>
  );
}
