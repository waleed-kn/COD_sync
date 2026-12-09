"use client";

import * as React from "react";
import { Check } from "lucide-react";
import {
  Button,
  Card,
  Input,
  Skeleton,
  Textarea,
} from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type {
  ExtractedFieldKey,
  ExtractedOrderFields,
} from "@/shared/mock/ai-capture";

export interface ExtractedOrderFormProps {
  draft: ExtractedOrderFields;
  missingFields: ExtractedFieldKey[];
  fieldErrors: Partial<Record<ExtractedFieldKey, string>>;
  isExtracting: boolean;
  isSaving: boolean;
  onFieldChange: (field: ExtractedFieldKey, value: string) => void;
  onDiscard: () => void;
  onSave: () => void;
  firstInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function ExtractedOrderForm({
  draft,
  missingFields,
  fieldErrors,
  isExtracting,
  isSaving,
  onFieldChange,
  onDiscard,
  onSave,
  firstInputRef,
}: ExtractedOrderFormProps) {
  const isMissing = (field: ExtractedFieldKey) =>
    missingFields.includes(field) && !draft[field].trim();

  const missingHint = (field: ExtractedFieldKey) =>
    isMissing(field) ? "Not found, please fill in" : undefined;

  const missingBorderClass = (field: ExtractedFieldKey) =>
    isMissing(field) ? "border-accent/65 bg-accent-soft/20" : undefined;

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-text">
          Extracted Order (Editable)
        </h2>
        <span className="inline-flex items-center rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-status-pending-text">
          AI
        </span>
      </div>

      {isExtracting ? (
        <div
          className="space-y-4"
          aria-busy="true"
          aria-label="Extracting order details"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="flex flex-1 flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                ref={firstInputRef}
                label="Customer Name"
                required
                placeholder="e.g. Ali Raza"
                value={draft.customerName}
                onChange={(e) => onFieldChange("customerName", e.target.value)}
                error={fieldErrors.customerName}
                className={missingBorderClass("customerName")}
              />
              {!fieldErrors.customerName && missingHint("customerName") && (
                <p className="mt-1 text-xs font-medium text-status-pending-text">
                  {missingHint("customerName")}
                </p>
              )}
            </div>

            <div>
              <Input
                label="Phone Number"
                required
                type="tel"
                placeholder="0301 2345678"
                value={draft.phone}
                onChange={(e) => onFieldChange("phone", e.target.value)}
                error={fieldErrors.phone}
                className={cn("tnum", missingBorderClass("phone"))}
              />
              {!fieldErrors.phone && missingHint("phone") && (
                <p className="mt-1 text-xs font-medium text-status-pending-text">
                  {missingHint("phone")}
                </p>
              )}
            </div>
          </div>

          <div>
            <Textarea
              label="Address"
              required
              rows={3}
              placeholder="House, street, sector, city"
              value={draft.address}
              onChange={(e) => onFieldChange("address", e.target.value)}
              error={fieldErrors.address}
              className={missingBorderClass("address")}
            />
            {!fieldErrors.address && missingHint("address") && (
              <p className="mt-1 text-xs font-medium text-status-pending-text">
                {missingHint("address")}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                label="Product"
                required
                placeholder="e.g. Black T-Shirt"
                value={draft.product}
                onChange={(e) => onFieldChange("product", e.target.value)}
                error={fieldErrors.product}
                className={missingBorderClass("product")}
              />
              {!fieldErrors.product && missingHint("product") && (
                <p className="mt-1 text-xs font-medium text-status-pending-text">
                  {missingHint("product")}
                </p>
              )}
            </div>

            <div>
              <Input
                label="Quantity"
                required
                type="number"
                min={1}
                step={1}
                placeholder="1"
                value={draft.quantity}
                onChange={(e) => onFieldChange("quantity", e.target.value)}
                error={fieldErrors.quantity}
                className={cn("tnum", missingBorderClass("quantity"))}
              />
              {!fieldErrors.quantity && missingHint("quantity") && (
                <p className="mt-1 text-xs font-medium text-status-pending-text">
                  {missingHint("quantity")}
                </p>
              )}
            </div>
          </div>

          <div>
            <Input
              label="Total Amount (PKR)"
              required
              type="number"
              min={1}
              step={1}
              placeholder="e.g. 1950"
              value={draft.amountPkr}
              onChange={(e) => onFieldChange("amountPkr", e.target.value)}
              error={fieldErrors.amountPkr}
              className={cn("tnum", missingBorderClass("amountPkr"))}
            />
            {!fieldErrors.amountPkr && missingHint("amountPkr") && (
              <p className="mt-1 text-xs font-medium text-status-pending-text">
                {missingHint("amountPkr")}
              </p>
            )}
          </div>

          <div className="mt-auto flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={onDiscard}
              disabled={isSaving}
              className="w-full sm:w-auto"
            >
              Discard
            </Button>
            <Button
              type="submit"
              loading={isSaving}
              rightIcon={<Check className="h-4 w-4" strokeWidth={1.75} />}
              className="w-full sm:w-auto"
            >
              Save Order
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
