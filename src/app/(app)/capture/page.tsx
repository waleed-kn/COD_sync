import { importOrdersAction } from "@/app/(app)/orders/actions";
import { requireUser } from "@/modules/auth";
import { SAMPLE_CSV } from "@/modules/orders";
import {
  DEFAULT_SAMPLE_CHAT,
  INITIAL_AI_CREDITS,
} from "@/shared/mock/ai-capture";
import { CapturePageClient } from "./CapturePageClient";

export default async function CapturePage() {
  await requireUser();

  return (
    <CapturePageClient
      initialChat={DEFAULT_SAMPLE_CHAT}
      initialCredits={INITIAL_AI_CREDITS}
      sampleCsv={SAMPLE_CSV}
      importAction={importOrdersAction}
    />
  );
}
