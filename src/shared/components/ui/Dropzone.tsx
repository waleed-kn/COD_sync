"use client";

import * as React from "react";
import { CloudUpload, FileSpreadsheet, X } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export interface DropzoneFile {
  name: string;
  size: number;
}

export interface DropzoneProps {
  accept?: string;
  helperText?: string;
  file?: DropzoneFile | null;
  error?: string;
  disabled?: boolean;
  onFileSelect?: (file: File) => void;
  onFileRemove?: () => void;
  className?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function Dropzone({
  accept = ".csv,text/csv",
  helperText = "Supports CSV files (max 2MB)",
  file = null,
  error,
  disabled = false,
  onFileSelect,
  onFileRemove,
  className,
}: DropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const openPicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelect?.(files[0]);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(event.dataTransfer.files);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-card border-2 border-dashed px-5 py-8 text-center transition-colors motion-reduce:transition-none cursor-pointer",
          disabled && "cursor-not-allowed opacity-55",
          error
            ? "border-danger bg-danger-soft/30"
            : isDragging
              ? "border-primary bg-primary-soft/45"
              : "border-border bg-bg/50 hover:border-sage hover:bg-bg/80"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          className="sr-only"
          aria-label="Upload CSV file"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <span
          className={cn(
            "mb-3 flex h-10 w-10 items-center justify-center rounded-full",
            error
              ? "bg-danger-soft text-danger"
              : "bg-surface text-text-muted border border-border"
          )}
          aria-hidden="true"
        >
          <CloudUpload className="h-5 w-5" strokeWidth={1.5} />
        </span>

        <p className="text-sm font-medium text-text">
          Drag and drop your CSV file here or click to browse
        </p>
        <p className="mt-1 text-xs text-text-muted">{helperText}</p>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {file && (
        <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"
              aria-hidden="true"
            >
              <FileSpreadsheet className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">
                {file.name}
              </p>
              <p className="tnum text-xs text-text-muted">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>

          {onFileRemove && (
            <button
              type="button"
              onClick={onFileRemove}
              aria-label={`Remove ${file.name}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text cursor-pointer sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
