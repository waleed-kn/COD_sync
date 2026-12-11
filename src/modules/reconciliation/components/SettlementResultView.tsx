"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  Modal,
  Pagination,
  StatusBadge,
  Stepper,
  Tabs,
  Toast,
  type OrderStatus,
} from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import { formatPkr } from "@/shared/lib/format";
import type { Result } from "@/shared/lib/result";
import type { RowStatus } from "../types";
import { RECONCILE_STEPS } from "./ui-types";

export interface SettlementResultRowView {
  id: string;
  trackingNumber: string;
  amount: number;
  expectedAmount: number | null;
  status: RowStatus;
  orderId: string | null;
  order: {
    id: string;
    orderNo: number;
    status: string;
    customerName: string;
  } | null;
}

export interface PaidPreviewData {
  eligible: number;
  alreadyPaid: number;
  returned: number;
  missing: number;
}

export interface ApplyPaidData {
  updated: number;
  alreadyPaid: number;
  returned: number;
  missing: number;
}

export interface SettlementResultViewProps {
  settlement: {
    id: string;
    fileName: string;
    uploadedAtLabel: string;
  };
  counts: Record<RowStatus, number>;
  totals: Record<RowStatus, number>;
  rows: SettlementResultRowView[];
  total: number;
  page: number;
  pageSize: number;
  activeStatus?: RowStatus;
  skippedCount?: number;
  previewPaidAction: (settlementId: string) => Promise<Result<PaidPreviewData>>;
  applyPaidAction: (settlementId: string) => Promise<Result<ApplyPaidData>>;
}

const ROW_STATUS_BADGE: Record<
  RowStatus,
  { label: string; className: string }
> = {
  MATCHED: {
    label: "Matched",
    className: "bg-status-delivered-bg text-status-delivered-text",
  },
  UNMATCHED: {
    label: "Unmatched",
    className: "bg-status-pending-bg text-status-pending-text",
  },
  AMOUNT_MISMATCH: {
    label: "Mismatch",
    className: "bg-status-returned-bg text-status-returned-text",
  },
  DUPLICATE: {
    label: "Duplicate",
    className: "bg-status-shipped-bg text-status-shipped-text",
  },
};

function RowStatusPill({ status }: { status: RowStatus }) {
  const cfg = ROW_STATUS_BADGE[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        cfg.className
      )}
    >
      {cfg.label}
    </span>
  );
}

export function SettlementResultView({
  settlement,
  counts,
  totals,
  rows,
  total,
  page,
  pageSize,
  activeStatus,
  skippedCount = 0,
  previewPaidAction,
  applyPaidAction,
}: SettlementResultViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = React.useState(false);
  const [previewData, setPreviewData] = React.useState<PaidPreviewData | null>(
    null
  );
  const [isApplying, setIsApplying] = React.useState(false);
  const [toast, setToast] = React.useState<{
    variant: "success" | "error" | "info";
    title: string;
    description?: string;
  } | null>(null);

  const totalRows =
    counts.MATCHED + counts.UNMATCHED + counts.AMOUNT_MISMATCH + counts.DUPLICATE;

  const currentTabId = activeStatus ?? "ALL";

  const updateUrl = (updates: { status?: RowStatus | "ALL"; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("skipped");

    if (updates.status !== undefined) {
      if (updates.status === "ALL") {
        params.delete("status");
      } else {
        params.set("status", updates.status);
      }
    }

    if (updates.page !== undefined) {
      if (updates.page > 1) {
        params.set("page", String(updates.page));
      } else {
        params.delete("page");
      }
    }

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleOpenMarkPaid = async () => {
    setIsLoadingPreview(true);
    setToast(null);
    const res = await previewPaidAction(settlement.id);
    setIsLoadingPreview(false);

    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not preview matched orders",
        description: res.error,
      });
      return;
    }

    setPreviewData(res.data);
    setPreviewOpen(true);
  };

  const handleConfirmApplyPaid = async () => {
    setIsApplying(true);
    const res = await applyPaidAction(settlement.id);
    setIsApplying(false);
    setPreviewOpen(false);

    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not mark orders as Paid",
        description: res.error,
      });
      return;
    }

    const skippedParts: string[] = [];
    if (res.data.alreadyPaid > 0) {
      skippedParts.push(`${res.data.alreadyPaid} already paid`);
    }
    if (res.data.returned > 0) {
      skippedParts.push(`${res.data.returned} returned skipped`);
    }
    if (res.data.missing > 0) {
      skippedParts.push(`${res.data.missing} deleted skipped`);
    }

    setToast({
      variant: res.data.updated > 0 ? "success" : "info",
      title:
        res.data.updated > 0
          ? `${res.data.updated} ${res.data.updated === 1 ? "order" : "orders"} marked as Paid`
          : "No eligible orders to update",
      description:
        skippedParts.length > 0 ? `${skippedParts.join(" · ")}.` : undefined,
    });

    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <Link
            href="/reconcile"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to Reconciliation</span>
          </Link>
          <h1 className="truncate text-2xl font-semibold tracking-tight text-text">
            {settlement.fileName}
          </h1>
          <p className="tnum text-sm text-text-muted">
            Uploaded {settlement.uploadedAtLabel}
          </p>
        </div>

        <Button
          onClick={handleOpenMarkPaid}
          loading={isLoadingPreview}
          disabled={counts.MATCHED === 0}
          leftIcon={<Check className="h-4 w-4" strokeWidth={1.75} />}
          className="w-full sm:w-auto"
        >
          Mark matched orders as Paid
        </Button>
      </div>

      {/* Stepper at Step 3 */}
      <Stepper steps={RECONCILE_STEPS} currentStep={3} />

      {skippedCount > 0 && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-card border border-accent/35 bg-accent-soft/50 p-3.5 text-xs text-text"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-status-pending-text"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p>
            <strong className="tnum font-medium">{skippedCount}</strong>{" "}
            {skippedCount === 1 ? "row was" : "rows were"} skipped during upload
            due to an empty tracking number or invalid amount.
          </p>
        </div>
      )}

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

      {/* Four Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <FileSpreadsheet className="h-4 w-4 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
            <span>Total Rows</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {totalRows}
          </p>
          <p className="mt-1 text-xs text-text-muted">Processed from CSV</p>
        </Card>

        <Card className="border-primary/25 bg-primary-soft/35 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Matched</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {counts.MATCHED}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-primary">
            {formatPkr(totals.MATCHED)}
          </p>
        </Card>

        <Card className="border-accent/30 bg-accent-soft/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-status-pending-text">
            <AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Unmatched</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {counts.UNMATCHED}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-status-pending-text">
            {formatPkr(totals.UNMATCHED)}
          </p>
        </Card>

        <Card className="border-danger/25 bg-danger-soft/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-danger">
            <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Amount Mismatch</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {counts.AMOUNT_MISMATCH}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-danger">
            {formatPkr(totals.AMOUNT_MISMATCH)}
          </p>
        </Card>
      </div>

      {/* Tabs + Rows Table / Mobile Cards */}
      <Card padded={false}>
        <div className="px-4 pt-3 sm:px-5">
          <Tabs
            ariaLabel="Filter settlement rows"
            value={currentTabId}
            onValueChange={(id) =>
              updateUrl({ status: id as RowStatus | "ALL", page: 1 })
            }
            items={[
              { id: "ALL", label: `All (${totalRows})` },
              { id: "MATCHED", label: `Matched (${counts.MATCHED})` },
              { id: "UNMATCHED", label: `Unmatched (${counts.UNMATCHED})` },
              {
                id: "AMOUNT_MISMATCH",
                label: `Mismatch (${counts.AMOUNT_MISMATCH})`,
              },
              { id: "DUPLICATE", label: `Duplicates (${counts.DUPLICATE})` },
            ]}
          />
        </div>

        {rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />}
              title="No rows in this category"
              description="Switch tabs above to inspect other settlement rows."
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <>
            {/* Desktop table (768px+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-[11px] font-medium uppercase tracking-wider text-text-muted">
                    <th scope="col" className="py-3 pl-5 pr-3 font-medium">
                      Tracking Number
                    </th>
                    <th scope="col" className="py-3 px-3 text-right font-medium">
                      Settlement Amount
                    </th>
                    <th scope="col" className="py-3 px-3 text-right font-medium">
                      Order Amount
                    </th>
                    <th scope="col" className="py-3 px-3 font-medium">
                      Customer
                    </th>
                    <th scope="col" className="py-3 px-3 font-medium">
                      Order Status
                    </th>
                    <th scope="col" className="py-3 pl-3 pr-5 text-right font-medium">
                      Match Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {rows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-bg/50">
                      <td className="tnum whitespace-nowrap py-3.5 pl-5 pr-3 text-xs font-medium text-text">
                        {row.trackingNumber}
                        {row.order && (
                          <span className="ml-2 text-text-muted">
                            #ORD-{row.order.orderNo}
                          </span>
                        )}
                      </td>
                      <td className="tnum whitespace-nowrap py-3.5 px-3 text-right text-sm font-medium text-text">
                        {formatPkr(row.amount)}
                      </td>
                      <td className="tnum whitespace-nowrap py-3.5 px-3 text-right text-sm text-text-muted">
                        {row.expectedAmount !== null
                          ? formatPkr(row.expectedAmount)
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3 text-sm text-text">
                        {row.order ? (
                          row.order.customerName
                        ) : (
                          <span className="text-text-muted">Not found</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3">
                        {row.order ? (
                          <StatusBadge status={row.order.status as OrderStatus} />
                        ) : (
                          <span className="text-xs text-text-muted">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                        <RowStatusPill status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards (< 768px) */}
            <ul className="divide-y divide-border/70 px-4 py-2 md:hidden">
              {rows.map((row) => (
                <li key={row.id} className="space-y-2 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="tnum truncate text-xs font-semibold text-text">
                        {row.trackingNumber}
                      </p>
                      <p className="truncate text-sm text-text-muted">
                        {row.order
                          ? `${row.order.customerName} · #ORD-${row.order.orderNo}`
                          : "No matching order"}
                      </p>
                    </div>
                    <RowStatusPill status={row.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-text-muted">
                      Settlement:{" "}
                      <strong className="tnum font-medium text-text">
                        {formatPkr(row.amount)}
                      </strong>
                    </span>
                    <span className="text-text-muted">
                      Order:{" "}
                      <strong className="tnum font-medium text-text">
                        {row.expectedAmount !== null
                          ? formatPkr(row.expectedAmount)
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border px-4 py-3.5 sm:px-5">
              <Pagination
                currentPage={page}
                totalItems={total}
                pageSize={pageSize}
                onPageChange={(nextPage) => updateUrl({ page: nextPage })}
                itemLabel="rows"
              />
            </div>
          </>
        )}
      </Card>

      {/* Mark matched orders as Paid confirmation modal */}
      <Modal
        open={previewOpen}
        onClose={() => !isApplying && setPreviewOpen(false)}
        title="Mark matched orders as Paid?"
        description="Only eligible matched orders will be updated. Already paid, returned, unmatched, mismatched, and duplicate rows are never modified."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPreviewOpen(false)}
              disabled={isApplying}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmApplyPaid}
              loading={isApplying}
              disabled={!previewData || previewData.eligible === 0}
              leftIcon={<Check className="h-4 w-4" strokeWidth={1.75} />}
            >
              {isApplying
                ? "Updating..."
                : `Confirm (${previewData?.eligible ?? 0} eligible)`}
            </Button>
          </>
        }
      >
        {previewData && (
          <div className="space-y-3 text-sm">
            <div className="rounded-control border border-primary/20 bg-primary-soft/45 p-3.5">
              <p className="tnum font-medium text-text">
                {previewData.eligible}{" "}
                {previewData.eligible === 1 ? "order" : "orders"} will be marked
                as <strong className="text-primary">Paid</strong>.
              </p>
            </div>

            {(previewData.alreadyPaid > 0 ||
              previewData.returned > 0 ||
              previewData.missing > 0) && (
              <ul className="space-y-1 text-xs text-text-muted">
                {previewData.alreadyPaid > 0 && (
                  <li className="tnum">
                    • {previewData.alreadyPaid} already marked Paid (skipped)
                  </li>
                )}
                {previewData.returned > 0 && (
                  <li className="tnum">
                    • {previewData.returned} marked Returned (skipped)
                  </li>
                )}
                {previewData.missing > 0 && (
                  <li className="tnum">
                    • {previewData.missing} deleted orders (skipped)
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
