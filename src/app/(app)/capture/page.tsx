import {
  createOrderAction,
  importOrdersAction,
} from "@/app/(app)/orders/actions";
import { requireUser } from "@/modules/auth";
import { SAMPLE_CSV } from "@/modules/orders";
import { CapturePageClient } from "./CapturePageClient";

export default async function CapturePage() {
  await requireUser();

  return (
    <CapturePageClient
      initialCredits={50}
      sampleCsv={SAMPLE_CSV}
      importAction={importOrdersAction}
      createOrderAction={createOrderAction}
    />
  );
}
