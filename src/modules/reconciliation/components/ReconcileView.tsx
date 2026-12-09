"use client";

import * as React from "react";
import Papa from "papaparse";
import { Stepper, Toast, type DropzoneFile } from "@/shared/components/ui";
import {
  guessHeaderColumn,
  MAX_SETTLEMENT_ROWS,
  MAX_SETTLEMENT_SIZE_BYTES,
  mockRunReconciliation,
  RECONCILE_STEPS,
  type ColumnMapping,
  type RecentReconciliationItem,
  type ReconciliationResultData,
} from "@/shared/mock/reconciliation";
import { RecentReconciliationsSection } from "./RecentReconciliationsSection";
import { ReconcileResultsView } from "./ReconcileResultsView";
import { ReconcileUploadAndMap } from "./ReconcileUploadAndMap";

const EMPTY_MAPPING: ColumnMapping = {
  trackingColumn: "",
  amountColumn: "",
  orderRefColumn: "",
  dateColumn: "",
};

export interface ReconcileViewProps {
  recentReconciliations: RecentReconciliationItem[];
}

export function ReconcileView({ recentReconciliations }: ReconcileViewProps) {
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [file, setFile] = React.useState<DropzoneFile | null>(null);
  const [headers, setHeaders] = React.useState<string[]>([]);
  const [parsedRows, setParsedRows] = React.useState<
    Array<Record<string, string>>
  >([]);
  const [mapping, setMapping] = React.useState<ColumnMapping>(EMPTY_MAPPING);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const [result, setResult] = React.useState<ReconciliationResultData | null>(
    null
  );
  const [markedPaid, setMarkedPaid] = React.useState(false);
  const [recentList, setRecentList] = React.useState<RecentReconciliationItem[]>(
    recentReconciliations
  );
  const [toast, setToast] = React.useState<{
    title: string;
    description?: string;
  } | null>(null);

  const handleFileSelect = (selected: File) => {
    setFileError(null);

    const isCsvName = selected.name.toLowerCase().endsWith(".csv");
    const isCsvMime =
      selected.type === "text/csv" ||
      selected.type === "application/vnd.ms-excel" ||
      selected.type === "";

    if (!isCsvName && !isCsvMime) {
      setFileError("Only CSV files (.csv) are supported.");
      return;
    }

    if (selected.size > MAX_SETTLEMENT_SIZE_BYTES) {
      setFileError("File exceeds the 2 MB limit. Please split the CSV.");
      return;
    }

    Papa.parse<Record<string, string>>(selected, {
      header: true,
      skipEmptyLines: "greedy",
      complete: (parsed) => {
        const csvHeaders = (parsed.meta.fields ?? [])
          .map((h) => h.trim())
          .filter(Boolean);

        if (csvHeaders.length < 2) {
          setFileError(
            "CSV must contain at least a tracking number column and an amount column."
          );
          return;
        }

        if (parsed.data.length === 0) {
          setFileError("CSV file has headers but no rows to reconcile.");
          return;
        }

        if (parsed.data.length > MAX_SETTLEMENT_ROWS) {
          setFileError(
            `CSV contains ${parsed.data.length.toLocaleString("en-PK")} rows, exceeding the ${MAX_SETTLEMENT_ROWS.toLocaleString("en-PK")}-row limit.`
          );
          return;
        }

        setFile({ name: selected.name, size: selected.size });
        setHeaders(csvHeaders);
        setParsedRows(parsed.data);
        setMapping({
          trackingColumn: guessHeaderColumn(csvHeaders, [
            "tracking",
            "cn",
            "awb",
            "consignment",
          ]),
          amountColumn: guessHeaderColumn(csvHeaders, [
            "amount",
            "settlement",
            "cod",
            "payout",
            "total",
          ]),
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
    setFile(null);
    setHeaders([]);
    setParsedRows([]);
    setMapping(EMPTY_MAPPING);
    setFileError(null);
    setStep(1);
  };

  const handleStartReconciliation = async () => {
    if (!file || !mapping.trackingColumn || !mapping.amountColumn) return;
    setIsProcessing(true);
    const data = await mockRunReconciliation(file.name, parsedRows, mapping);
    setIsProcessing(false);
    setResult(data);
    setMarkedPaid(false);
    setStep(3);

    setRecentList((prev) => [
      {
        id: `set-${Date.now()}`,
        fileName: data.fileName,
        dateLabel: "Today",
        totalRows: data.summary.totalRows,
        matchedCount: data.summary.matchedCount,
        matchedPkr: data.summary.matchedPkr,
        unmatchedCount: data.summary.unmatchedCount,
        unmatchedPkr: data.summary.unmatchedPkr,
        mismatchCount: data.summary.mismatchCount,
        mismatchPkr: data.summary.mismatchPkr,
      },
      ...prev,
    ]);
  };

  const handleConfirmMarkPaid = () => {
    if (!result) return;
    setMarkedPaid(true);
    setToast({
      title: `${result.summary.matchedCount} matched orders marked as Paid`,
      description: `Total reconciled: PKR ${result.summary.matchedPkr.toLocaleString("en-PK")}`,
    });
  };

  const handleStartOver = () => {
    handleFileRemove();
    setResult(null);
    setMarkedPaid(false);
    setToast(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Courier Settlement Reconciliation
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Upload your courier settlement CSV and match payments with your
          orders.
        </p>
      </div>

      {/* 3-step Stepper */}
      <Stepper steps={RECONCILE_STEPS} currentStep={step} />

      {toast && (
        <div className="flex justify-end">
          <Toast
            variant="success"
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      {/* Steps 1 & 2 */}
      {step !== 3 && (
        <ReconcileUploadAndMap
          step={step}
          file={file}
          rowCount={parsedRows.length}
          headers={headers}
          previewRows={parsedRows.slice(0, 5)}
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
      )}

      {/* Step 3: Results */}
      {step === 3 && result && (
        <ReconcileResultsView
          result={result}
          markedPaid={markedPaid}
          onConfirmMarkPaid={handleConfirmMarkPaid}
          onStartOver={handleStartOver}
        />
      )}

      {/* Recent Reconciliations shown below stepper on Step 1 */}
      {step === 1 && <RecentReconciliationsSection items={recentList} />}
    </div>
  );
}
