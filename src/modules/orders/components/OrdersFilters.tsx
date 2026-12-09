"use client";

import * as React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, Modal, Select } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type { OrderStatusValue } from "../schemas";
import {
  ORDER_COURIER_OPTIONS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
} from "./types";

export interface OrdersFilterControlsProps {
  selectedStatuses: OrderStatusValue[];
  selectedCourier: string;
  onToggleStatus: (status: OrderStatusValue) => void;
  onCourierChange: (courier: string) => void;
  onClearAll: () => void;
}

function FilterFields({
  selectedStatuses,
  selectedCourier,
  onToggleStatus,
  onCourierChange,
}: Omit<OrdersFilterControlsProps, "onClearAll">) {
  return (
    <div className="space-y-4">
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-medium uppercase tracking-wider text-text-muted">
          Status
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          {ORDER_STATUS_OPTIONS.map((opt) => {
            const checked = selectedStatuses.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-control px-2 py-1 text-sm text-text transition-colors hover:bg-bg"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleStatus(opt.value)}
                  className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="border-t border-border pt-4">
        <Select
          label="Courier"
          options={ORDER_COURIER_OPTIONS}
          value={selectedCourier}
          onChange={(e) => onCourierChange(e.target.value)}
        />
      </div>
    </div>
  );
}

export function OrdersFilterButton({
  selectedStatuses,
  selectedCourier,
  onToggleStatus,
  onCourierChange,
  onClearAll,
}: OrdersFilterControlsProps) {
  const [open, setOpen] = React.useState(false);
  const popoverRef = React.useRef<HTMLDivElement>(null);

  const activeCount = selectedStatuses.length + (selectedCourier ? 1 : 0);

  React.useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        // Only auto-close desktop popover on outside click
        if (window.innerWidth >= 640) {
          setOpen(false);
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={popoverRef} className="relative">
      <Button
        variant="secondary"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        leftIcon={
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
        }
        className={cn(activeCount > 0 && "border-primary/40 bg-primary-soft/40")}
      >
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="tnum ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-medium text-white">
            {activeCount}
          </span>
        )}
      </Button>

      {/* Desktop popover (640px+) */}
      {open && (
        <div
          role="dialog"
          aria-label="Filter orders"
          className="hidden sm:block absolute right-0 z-40 mt-2 w-72 rounded-card border border-border bg-surface p-4 shadow-card"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text">Filters</h3>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-primary hover:text-primary-hover cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          <FilterFields
            selectedStatuses={selectedStatuses}
            selectedCourier={selectedCourier}
            onToggleStatus={onToggleStatus}
            onCourierChange={onCourierChange}
          />

          <div className="mt-4 flex justify-end border-t border-border pt-3">
            <Button size="md" onClick={() => setOpen(false)} className="h-9 sm:h-9 px-3.5 text-xs">
              Done
            </Button>
          </div>
        </div>
      )}

      {/* Mobile bottom sheet (< 640px) */}
      <div className="sm:hidden">
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Filter Orders"
          footer={
            <>
              <Button variant="secondary" onClick={onClearAll}>
                Clear all
              </Button>
              <Button onClick={() => setOpen(false)}>Apply Filters</Button>
            </>
          }
        >
          <FilterFields
            selectedStatuses={selectedStatuses}
            selectedCourier={selectedCourier}
            onToggleStatus={onToggleStatus}
            onCourierChange={onCourierChange}
          />
        </Modal>
      </div>
    </div>
  );
}

export interface ActiveFilterChipsProps {
  query: string;
  selectedStatuses: OrderStatusValue[];
  selectedCourier: string;
  onRemoveQuery: () => void;
  onRemoveStatus: (status: OrderStatusValue) => void;
  onRemoveCourier: () => void;
  onClearAll: () => void;
}

export function ActiveFilterChips({
  query,
  selectedStatuses,
  selectedCourier,
  onRemoveQuery,
  onRemoveStatus,
  onRemoveCourier,
  onClearAll,
}: ActiveFilterChipsProps) {
  const hasAny =
    Boolean(query.trim()) || selectedStatuses.length > 0 || Boolean(selectedCourier);

  if (!hasAny) return null;

  return (
    <div
      aria-label="Active filters"
      className="flex flex-wrap items-center gap-2"
    >
      {query.trim() && (
        <button
          type="button"
          onClick={onRemoveQuery}
          aria-label="Clear search query"
          className="inline-flex min-h-11 sm:min-h-7 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-text transition-colors hover:bg-bg cursor-pointer"
        >
          <span>
            Search: <strong className="font-medium">{query.trim()}</strong>
          </span>
          <X className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}

      {selectedStatuses.map((status) => (
        <button
          key={status}
          type="button"
          onClick={() => onRemoveStatus(status)}
          aria-label={`Remove ${ORDER_STATUS_LABELS[status]} filter`}
          className="inline-flex min-h-11 sm:min-h-7 items-center gap-1.5 rounded-full border border-primary/25 bg-primary-soft/60 px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary-soft cursor-pointer"
        >
          <span>{ORDER_STATUS_LABELS[status]}</span>
          <X className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
        </button>
      ))}

      {selectedCourier && (
        <button
          type="button"
          onClick={onRemoveCourier}
          aria-label="Remove courier filter"
          className="inline-flex min-h-11 sm:min-h-7 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-text transition-colors hover:bg-bg cursor-pointer"
        >
          <span>
            Courier: <strong className="font-medium">{selectedCourier}</strong>
          </span>
          <X className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="min-h-11 sm:min-h-7 px-2 py-1 text-xs font-medium text-primary hover:text-primary-hover cursor-pointer"
      >
        Clear all
      </button>
    </div>
  );
}
