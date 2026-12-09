"use client";

import * as React from "react";
import { CaptureView } from "@/modules/ai-capture";
import {
  ImportOrdersModal,
  type ImportActionState,
} from "@/modules/orders/components/ImportOrdersModal";

export interface CapturePageClientProps {
  initialChat: string;
  initialCredits: number;
  sampleCsv: string;
  importAction: (
    prevState: ImportActionState,
    formData: FormData
  ) => Promise<ImportActionState>;
}

export function CapturePageClient({
  initialChat,
  initialCredits,
  sampleCsv,
  importAction,
}: CapturePageClientProps) {
  const [importOpen, setImportOpen] = React.useState(false);

  return (
    <>
      <CaptureView
        initialChat={initialChat}
        initialCredits={initialCredits}
        onOpenCsvImport={() => setImportOpen(true)}
      />
      <ImportOrdersModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        sampleCsv={sampleCsv}
        importAction={importAction}
      />
    </>
  );
}
