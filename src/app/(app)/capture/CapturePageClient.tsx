"use client";

import * as React from "react";
import { CaptureView } from "@/modules/ai-capture";
import {
  ImportOrdersModal,
  type ImportActionState,
} from "@/modules/orders/components/ImportOrdersModal";
import type { Result } from "@/shared/lib/result";

export interface CapturePageClientProps {
  initialCredits: number;
  sampleCsv: string;
  importAction: (
    prevState: ImportActionState,
    formData: FormData
  ) => Promise<ImportActionState>;
  createOrderAction: (input: unknown) => Promise<Result<{ id: string }>>;
}

export function CapturePageClient({
  initialCredits,
  sampleCsv,
  importAction,
  createOrderAction,
}: CapturePageClientProps) {
  const [importOpen, setImportOpen] = React.useState(false);

  return (
    <>
      <CaptureView
        initialCredits={initialCredits}
        createOrderAction={createOrderAction}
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
