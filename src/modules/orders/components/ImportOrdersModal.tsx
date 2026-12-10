"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
} from "lucide-react";
import {
  Button,
  Dropzone,
  Modal,
  type DropzoneFile,
} from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";
import type { CsvRowError } from "../csv-import";

const MAX_CSV_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_CSV_ROWS = 2000;

const REQUIRED_COLUMNS: ReadonlyArray<{
  label: string;
  aliases: readonly string[];
}> = [
  { label: "Customer Name", aliases: ["customername", "customer", "name"] },
  { label: "Phone Number", aliases: ["phone", "phonenumber", "mobile", "contact"] },
  { label: "Address", aliases: ["address"] },
  { label: "Product", aliases: ["product", "item"] },
  { label: "Quantity", aliases: ["quantity", "qty"] },
  {
    label: "Total Amount",
    aliases: ["totalamount", "amount", "total", "price", "codamount"],
  },
];

const OPTIONAL_COLUMNS = ["Courier", "Tracking Number"] as const;

export interface ImportOrdersSummary {
  imported: number;
  failed: CsvRowError[];
}

export type ImportActionState = Result<ImportOrdersSummary> | null;

export interface ImportOrdersModalProps {
  open: boolean;
  onClose?: () => void;
  closeHref?: string;
  sampleCsv: string;
  importAction: (
    prevState: ImportActionState,
    formData: FormData
  ) => Promise<ImportActionState>;
  onImportComplete?: (result: ImportOrdersSummary) => void;
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

export function ImportOrdersModal({
  open,
  onClose,
  closeHref = "/capture",
  sampleCsv,
  importAction,
  onImportComplete,
}: ImportOrdersModalProps) {
  const router = useRouter();
  const [rawFile, setRawFile] = React.useState<File | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<DropzoneFile | null>(
    null
  );
  const [validatedRows, setValidatedRows] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isValidating, setIsValidating] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [result, setResult] = React.useState<ImportOrdersSummary | null>(null);

  const resetState = React.useCallback(() => {
    setRawFile(null);
    setSelectedFile(null);
    setValidatedRows(null);
    setError(null);
    setIsValidating(false);
    setIsUploading(false);
    setResult(null);
  }, []);

  const handleClose = () => {
    if (isUploading) return;
    const shouldRefresh = Boolean(result);
    resetState();
    if (onClose) {
      onClose();
    } else {
      router.replace(closeHref);
    }
    if (shouldRefresh) {
      router.refresh();
    }
  };

  const handleFileSelect = (file: File) => {
    setError(null);
    setValidatedRows(null);
    setRawFile(null);

    const isCsvName = file.name.toLowerCase().endsWith(".csv");
    if (!isCsvName) {
      setSelectedFile(null);
      setError("Only CSV files (.csv) are supported.");
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setError("CSV is empty.");
      return;
    }

    if (file.size > MAX_CSV_SIZE_BYTES) {
      setSelectedFile(null);
      setError("File exceeds the 2 MB size limit. Please split your CSV.");
      return;
    }

    setIsValidating(true);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      complete: (parsed) => {
        setIsValidating(false);

        const normalizedHeaders = new Set(
          (parsed.meta.fields ?? []).map((h) => normalizeHeader(h))
        );

        const missingColumns = REQUIRED_COLUMNS.filter(
          (col) => !col.aliases.some((alias) => normalizedHeaders.has(alias))
        ).map((col) => col.label);

        if (missingColumns.length > 0) {
          setSelectedFile(null);
          setError(`Missing required columns: ${missingColumns.join(", ")}.`);
          return;
        }

        const rowCount = parsed.data.length;
        if (rowCount === 0) {
          setSelectedFile(null);
          setError("This CSV has headers but no order rows to import.");
          return;
        }

        if (rowCount > MAX_CSV_ROWS) {
          setSelectedFile(null);
          setError(
            `CSV contains ${rowCount.toLocaleString("en-PK")} rows, which exceeds the ${MAX_CSV_ROWS.toLocaleString("en-PK")}-row limit.`
          );
          return;
        }

        setRawFile(file);
        setSelectedFile({ name: file.name, size: file.size });
        setValidatedRows(rowCount);
      },
      error: () => {
        setIsValidating(false);
        setSelectedFile(null);
        setError("Could not parse this CSV file. Please check its formatting.");
      },
    });
  };

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sample-orders.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUpload = async () => {
    if (!rawFile || !validatedRows) return;

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.set("file", rawFile);
      const actionResult = await importAction(null, formData);

      if (!actionResult) {
        setError("Something went wrong. Please try again.");
        return;
      }

      if (!actionResult.ok) {
        setError(actionResult.error);
        return;
      }

      setResult(actionResult.data);
      onImportComplete?.(actionResult.data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const canUpload = Boolean(
    rawFile && selectedFile && validatedRows && !error && !isValidating
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Import Orders"
      description={
        result
          ? "Import complete. Review the summary below."
          : "Upload a CSV file to import your orders."
      }
      size="lg"
      className="h-[92dvh] sm:h-auto"
      footer={
        result ? (
          <Button onClick={handleClose} className="w-full sm:w-auto">
            Done
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isUploading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!canUpload}
              loading={isUploading}
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
              className="w-full sm:w-auto"
            >
              {isUploading ? "Importing..." : "Upload & Continue"}
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-bg/60 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"
                aria-hidden="true"
              >
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <p className="tnum text-base font-semibold text-text">
                  {result.imported} imported, {result.failed.length} failed
                </p>
                <p className="text-xs text-text-muted">
                  {result.imported > 0
                    ? "Valid rows have been added to your orders list."
                    : "No new orders were imported from this file."}
                </p>
              </div>
            </div>
          </div>

          {result.failed.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-medium uppercase tracking-wider text-text-muted">
                Failed Rows ({result.failed.length})
              </h3>
              <ul
                aria-label="Failed CSV rows"
                className="max-h-56 divide-y divide-border overflow-y-auto rounded-card border border-border bg-surface"
              >
                {result.failed.map((item, idx) => (
                  <li
                    key={`${item.rowNumber}-${idx}`}
                    className="flex items-start gap-2.5 px-3.5 py-2.5 text-sm"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="text-text">
                      {item.reason.startsWith(`Row ${item.rowNumber}:`) ? (
                        item.reason
                      ) : (
                        <>
                          <strong className="tnum font-medium">
                            Row {item.rowNumber}:
                          </strong>{" "}
                          <span className="text-text-muted">{item.reason}</span>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          {/* Left: Dropzone */}
          <div className="space-y-2.5 sm:col-span-7">
            <Dropzone
              helperText="CSV files only, max 2 MB, up to 2,000 rows"
              file={selectedFile}
              error={error ?? undefined}
              disabled={isUploading}
              onFileSelect={handleFileSelect}
              onFileRemove={() => {
                setRawFile(null);
                setSelectedFile(null);
                setValidatedRows(null);
                setError(null);
              }}
            />

            {validatedRows !== null && !error && (
              <p
                role="status"
                className="flex items-center gap-1.5 text-xs font-medium text-primary"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="tnum">
                  Validated {validatedRows.toLocaleString("en-PK")}{" "}
                  {validatedRows === 1 ? "row" : "rows"} — ready to upload.
                </span>
              </p>
            )}
          </div>

          {/* Right: CSV Format card */}
          <div className="rounded-card border border-border bg-bg/50 p-4 sm:col-span-5">
            <h3 className="text-sm font-semibold text-text">CSV Format</h3>

            <div className="mt-3 space-y-3 text-xs">
              <div>
                <p className="font-medium text-text">Required columns:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-muted">
                  {REQUIRED_COLUMNS.map((col) => (
                    <li key={col.label}>{col.label}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-medium text-text">Optional columns:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-muted">
                  {OPTIONAL_COLUMNS.map((col) => (
                    <li key={col}>{col}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 text-xs font-medium text-primary underline underline-offset-4 hover:text-primary-hover cursor-pointer"
              >
                <Download
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Download sample CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
