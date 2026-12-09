"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import {
  Button,
  Card,
  Dropzone,
  Select,
  type DropzoneFile,
  type SelectOption,
} from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import {
  SAMPLE_SETTLEMENT_CSV_CONTENT,
  type UiColumnMapping as ColumnMapping,
} from "./ui-types";

export interface ReconcileUploadAndMapProps {
  step: 1 | 2;
  file: DropzoneFile | null;
  rowCount: number;
  headers: string[];
  previewRows: Array<Record<string, string>>;
  mapping: ColumnMapping;
  fileError: string | null;
  isProcessing: boolean;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  onContinueToMap: () => void;
  onBackToUpload: () => void;
  onMappingChange: (field: keyof ColumnMapping, value: string) => void;
  onStartReconciliation: () => void;
}

export function ReconcileUploadAndMap({
  step,
  file,
  rowCount,
  headers,
  previewRows,
  mapping,
  fileError,
  isProcessing,
  onFileSelect,
  onFileRemove,
  onContinueToMap,
  onBackToUpload,
  onMappingChange,
  onStartReconciliation,
}: ReconcileUploadAndMapProps) {
  const requiredOptions: SelectOption[] = [
    { value: "", label: "Select column..." },
    ...headers.map((h) => ({ value: h, label: h })),
  ];

  const optionalOptions: SelectOption[] = [
    { value: "", label: "None (optional)" },
    ...headers.map((h) => ({ value: h, label: h })),
  ];

  const sameColumnSelected =
    Boolean(mapping.trackingColumn) &&
    mapping.trackingColumn === mapping.amountColumn;

  const canStart =
    step === 2 &&
    Boolean(mapping.trackingColumn) &&
    Boolean(mapping.amountColumn) &&
    !sameColumnSelected &&
    !isProcessing;

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_SETTLEMENT_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "settlement_dec_2026.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Step 1 Upload Dropzone Card */}
        <Card
          className={cn(
            "flex flex-col justify-between lg:col-span-7",
            step === 2 && "hidden lg:flex lg:opacity-80"
          )}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-text">
                Upload Settlement CSV
              </h2>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline underline-offset-4 hover:text-primary-hover cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Download sample CSV</span>
              </button>
            </div>

            <Dropzone
              helperText="Supports CSV files (max 2 MB, up to 2,000 rows)"
              file={file}
              error={fileError ?? undefined}
              disabled={isProcessing}
              onFileSelect={onFileSelect}
              onFileRemove={onFileRemove}
            />

            {file && !fileError && (
              <div className="flex flex-col gap-3 rounded-control border border-primary/20 bg-primary-soft/45 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="tnum text-xs font-medium text-text">
                  {headers.length} {headers.length === 1 ? "column" : "columns"} detected
                  {" · "}previewing first {rowCount.toLocaleString("en-PK")}{" "}
                  {rowCount === 1 ? "row" : "rows"}.
                </p>

                {step === 1 && (
                  <Button
                    onClick={onContinueToMap}
                    rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                    className="w-full sm:w-auto"
                  >
                    Continue
                  </Button>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Right: Step 2 Column Mapping Card */}
        <Card
          className={cn(
            "flex flex-col justify-between lg:col-span-5",
            step === 1 && "hidden lg:flex lg:opacity-65"
          )}
        >
          <div>
            <h2 className="text-base font-semibold text-text">
              Column Mapping
            </h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Match your CSV columns with required fields.
            </p>

            <div className="mt-4 space-y-3.5">
              <Select
                label="Tracking Number"
                required
                disabled={step === 1 || headers.length === 0}
                options={requiredOptions}
                value={mapping.trackingColumn}
                onChange={(e) =>
                  onMappingChange("trackingColumn", e.target.value)
                }
              />

              <Select
                label="Settlement Amount"
                required
                disabled={step === 1 || headers.length === 0}
                options={requiredOptions}
                value={mapping.amountColumn}
                error={
                  sameColumnSelected
                    ? "Choose two different columns for Tracking Number and Settlement Amount."
                    : undefined
                }
                onChange={(e) =>
                  onMappingChange("amountColumn", e.target.value)
                }
              />

              <Select
                label="Reference / Order #"
                disabled={step === 1 || headers.length === 0}
                options={optionalOptions}
                value={mapping.orderRefColumn}
                onChange={(e) =>
                  onMappingChange("orderRefColumn", e.target.value)
                }
              />

              <Select
                label="Date"
                disabled={step === 1 || headers.length === 0}
                options={optionalOptions}
                value={mapping.dateColumn}
                onChange={(e) => onMappingChange("dateColumn", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            {step === 2 ? (
              <Button
                variant="secondary"
                onClick={onBackToUpload}
                disabled={isProcessing}
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.5} />}
                className="w-full sm:w-auto"
              >
                Back
              </Button>
            ) : (
              <span className="text-xs text-text-faint">
                Upload a CSV to map columns
              </span>
            )}

            <Button
              onClick={onStartReconciliation}
              disabled={!canStart}
              loading={isProcessing}
              className="w-full sm:w-auto"
            >
              {isProcessing ? "Reconciling..." : "Start Reconciliation"}
            </Button>
          </div>
        </Card>
      </div>

      {/* Step 2: Preview of first 5 rows */}
      {step === 2 && previewRows.length > 0 && (
        <Card padded={false}>
          <div className="border-b border-border px-5 py-3.5">
            <h3 className="text-sm font-semibold text-text">
              CSV Preview (first {previewRows.length} rows)
            </h3>
            <p className="text-xs text-text-muted">
              Verify that your selected columns match the data below before
              reconciling.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-bg/50 text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  {headers.map((header) => {
                    const isMapped =
                      header === mapping.trackingColumn ||
                      header === mapping.amountColumn ||
                      header === mapping.orderRefColumn ||
                      header === mapping.dateColumn;
                    return (
                      <th
                        key={header}
                        scope="col"
                        className={cn(
                          "whitespace-nowrap px-4 py-2.5 font-medium",
                          isMapped && "bg-primary-soft/50 text-primary"
                        )}
                      >
                        {header}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {previewRows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-bg/40">
                    {headers.map((header) => (
                      <td
                        key={header}
                        className="tnum whitespace-nowrap px-4 py-2.5 text-text"
                      >
                        {row[header] || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
