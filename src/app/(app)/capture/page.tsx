import {
  createOrderAction,
  importOrdersAction,
} from "@/app/(app)/orders/actions";
import { CaptureView } from "@/modules/ai-capture";
import { requireUser } from "@/modules/auth";
import { ImportOrdersModal, SAMPLE_CSV } from "@/modules/orders";

export default async function CapturePage({
  searchParams,
}: {
  searchParams: Promise<{ import?: string }>;
}) {
  await requireUser();
  const params = await searchParams;
  const importOpen = params.import === "1";

  return (
    <>
      <CaptureView
        initialCredits={50}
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
