"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
}

function getPageNumbers(current: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "orders",
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(currentPage, 1), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);
  const pages = getPageNumbers(safePage, totalPages);

  const canPrev = safePage > 1;
  const canNext = safePage < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p className="tnum text-xs text-text-muted">
        Showing {startItem} – {endItem} of {totalItems} {itemLabel}
      </p>

      {/* Mobile simplified Prev / Next (< 640px) */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => canPrev && onPageChange(safePage - 1)}
          className="inline-flex h-11 items-center justify-center gap-1 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-text transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
          Prev
        </button>
        <span className="tnum text-xs font-medium text-text-muted">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => canNext && onPageChange(safePage + 1)}
          className="inline-flex h-11 items-center justify-center gap-1 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-text transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Desktop numbered pagination (640px+) */}
      <div className="hidden sm:flex sm:items-center sm:gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={!canPrev}
          onClick={() => canPrev && onPageChange(safePage - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>

        {pages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="inline-flex h-8 w-8 items-center justify-center text-xs text-text-faint"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === safePage ? "page" : undefined}
              onClick={() => onPageChange(entry)}
              className={cn(
                "tnum inline-flex h-8 min-w-8 items-center justify-center rounded-control px-2 text-xs font-medium transition-colors cursor-pointer",
                entry === safePage
                  ? "bg-primary text-white"
                  : "text-text-muted hover:bg-bg hover:text-text"
              )}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          disabled={!canNext}
          onClick={() => canNext && onPageChange(safePage + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
