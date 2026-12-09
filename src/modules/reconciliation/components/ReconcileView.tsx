"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { Stepper, Toast, type DropzoneFile } from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";
import { suggestColumns } from "../column-suggest";
import type { SkippedRow } from "../types";
import { RecentReconciliationsSection } from "./RecentReconciliationsSection";
import { ReconcileUploadAndMap } from "./ReconcileUploadAndMap";
import {
  guessHeaderColumn,
  MAX_SETTLEMENT_SIZE_BYTES,
  RECONCILE_STEPS,
  type RecentReconciliationItem,
  type UiColumnMapping,
} from "./ui-types";

const EMPTY_MAPPING: UiColumnMapping = {
  trackingColumn: "",
  amountColumn: "",
  orderRefColumn: "",
  dateColumn: "",
};

export type ProcessActionState = Result<{
  settlementId: string;
  skipped: SkippedRow[];
  totalRows: number;
}> | null;

export interface ReconcileViewProps {
  recentReconciliations: RecentReconciliationItem[];
  processAction: (
    prevState: ProcessActionState,
    formData: FormData
  ) => Promise<ProcessActionState>;
}

export function ReconcileView({
  recentReconciliations,
  processAction,
}: ReconcileViewProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [rawFile, setRawFile] = React.useState<File | null>(null);
  const [file, setFile] = React.useState<DropzoneFile | null>(null);
  const [headers, setHeaders] = React.useState<string[]>([]);
  const [previewRows, setPreviewRows] = React.useState<
    Array<Record<string, string>>
  >([]);
  const [mapping, setMapping] = React.useState<UiColumnMapping>(EMPTY_MAPPING);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const [toast, setToast] = React.useState<{
    variant: "success" | "error" | "info";
    title: string;
    description?: string;
  } | null>(null);

  const handleFileSelect = (selected: File) => {
    setFileError(null);
    setToast(null);

    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setFileError("Only CSV files (.csv) are supported.");
      return;
    }

    if (selected.size === 0) {
      setFileError("The selected CSV file is empty.");
      return;
    }

    if (selected.size > MAX_SETTLEMENT_SIZE_BYTES) {
      setFileError("File exceeds the 2 MB limit. Please split the CSV.");
      return;
    }

    // Fast client-side preview (first 5 rows only; server validates the full file)
    Papa.parse<Record<string, string>>(selected, {
      header: true,
      skipEmptyLines: true,
      preview: 5,
      complete: (parsed) => {
        const csvHeaders = (parsed.meta.fields ?? [])
          .map((h) => h.trim())
          .filter(Boolean);

        const hasDuplicates =
          Boolean(
            parsed.meta.renamedHeaders &&
              Object.keys(parsed.meta.renamedHeaders).length > 0
          ) || new Set(csvHeaders).size !== csvHeaders.length;

        if (hasDuplicates) {
          setFileError(
            "Two columns in your file have the same name. Rename one of them and upload again."
          );
          return;
        }

        if (csvHeaders.length < 2) {
          setFileError(
            "CSV must contain at least a tracking number column and an amount column."
          );
          return;
        }

        if (parsed.data.length === 0) {
          setFileError("The file has headers but no data rows.");
          return;
        }

        const suggested = suggestColumns(csvHeaders);

        setRawFile(selected);
        setFile({ name: selected.name, size: selected.size });
        setHeaders(csvHeaders);
        setPreviewRows(parsed.data);
        setMapping({
          trackingColumn: suggested.tracking ?? "",
          amountColumn: suggested.amount ?? "",
          orderRefColumn: guessHeaderColumn(csvHeaders, [
            "order",
            "ref",
            "invoice",
          ]),
          dateColumn: guessHeaderColumn(csvHeaders, ["date", "settled"]),
        });
      },
      error: () => {
        setFileError("Could not parse this CSV file. Please check its format.");
      },
    });
  };

  const handleFileRemove = () => {
    setRawFile(null);
    setFile(null);
    setHeaders([]);
    setPreviewRows([]);
    setMapping(EMPTY_MAPPING);
    setFileError(null);
    setStep(1);
  };

  const handleStartReconciliation = async () => {
    if (!rawFile || !mapping.trackingColumn || !mapping.amountColumn) return;

    if (mapping.trackingColumn === mapping.amountColumn) {
      setToast({
        variant: "error",
        title: "Choose two different columns",
        description: "Tracking Number and Settlement Amount cannot be the same column.",
      });
      return;
    }

    setIsProcessing(true);
    setToast(null);

    try {
      const formData = new FormData();
      formData.set("file", rawFile);
      formData.set("trackingColumn", mapping.trackingColumn);
      formData.set("amountColumn", mapping.amountColumn);

      const res = await processAction(null, formData);

      if (!res) {
        setToast({
          variant: "error",
          title: "Reconciliation failed",
          description: "Something went wrong. Please try again.",
        });
        return;
      }

      if (!res.ok) {
        setToast({
          variant: "error",
          title: "Could not process settlement",
          description: res.error,
        });
        return;
      }

      const skippedCount = res.data.skipped.length;
      const query = skippedCount > 0 ? `?skipped=${skippedCount}` : "";
      router.push(`/reconcile/${res.data.settlementId}${query}`);
    } catch {
      setToast({
        variant: "error",
        title: "Reconciliation failed",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Courier Settlement Reconciliation
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Upload your courier settlement CSV and match payments with your
          orders.
        </p>
      </div>

      <Stepper steps={RECONCILE_STEPS} currentStep={step} />

      {toast && (
        <div className="flex justify-end">
          <Toast
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      <ReconcileUploadAndMap
        step={step}
        file={file}
        rowCount={previewRows.length}
        headers={headers}
        previewRows={previewRows}
        mapping={mapping}
        fileError={fileError}
        isProcessing={isProcessing}
        onFileSelect={handleFileSelect}
        onFileRemove={handleFileRemove}
        onContinueToMap={() => setStep(2)}
        onBackToUpload={() => setStep(1)}
        onMappingChange={(field, value) =>
          setMapping((prev) => ({ ...prev, [field]: value }))
        }
        onStartReconciliation={handleStartReconciliation}
      />

      {step === 1 && (
        <RecentReconciliationsSection items={recentReconciliations} />
      )}
    </div>
  );
}
