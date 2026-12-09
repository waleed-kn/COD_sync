"use client";

import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  RotateCcw,
} from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  Modal,
  Tabs,
} from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type {
  ReconciliationResultData,
  ReconciliationRowItem,
  ReconciliationRowStatus,
} from "@/shared/mock/reconciliation";

export interface ReconcileResultsViewProps {
  result: ReconciliationResultData;
  markedPaid: boolean;
  onConfirmMarkPaid: () => void;
  onStartOver: () => void;
}

const ROW_STATUS_BADGE: Record<
  ReconciliationRowStatus,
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

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

function RowStatusPill({ status }: { status: ReconciliationRowStatus }) {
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

export function ReconcileResultsView({
  result,
  markedPaid,
  onConfirmMarkPaid,
  onStartOver,
}: ReconcileResultsViewProps) {
  const [activeTab, setActiveTab] = React.useState("all");
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const { summary, rows } = result;

  const filteredRows = React.useMemo(() => {
    switch (activeTab) {
      case "matched":
        return rows.filter((r) => r.status === "MATCHED");
      case "unmatched":
        return rows.filter((r) => r.status === "UNMATCHED");
      case "mismatch":
        return rows.filter((r) => r.status === "AMOUNT_MISMATCH");
      case "duplicates":
        return rows.filter((r) => r.status === "DUPLICATE");
      default:
        return rows;
    }
  }, [activeTab, rows]);

  return (
    <div className="space-y-5">
      {/* Summary action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text">
            Results for{" "}
            <span className="font-semibold text-primary">{result.fileName}</span>
          </p>
          <p className="text-xs text-text-muted">
            Review matched, unmatched, and mismatched rows before updating order
            payment statuses.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Button
            variant="secondary"
            onClick={onStartOver}
            leftIcon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}
            className="w-full sm:w-auto"
          >
            Upload New CSV
          </Button>
          <Button
            onClick={() => setConfirmOpen(true)}
            disabled={summary.matchedCount === 0 || markedPaid}
            leftIcon={<Check className="h-4 w-4" strokeWidth={1.75} />}
            className="w-full sm:w-auto"
          >
            {markedPaid
              ? "Matched Orders Marked Paid"
              : "Mark matched orders as Paid"}
          </Button>
        </div>
      </div>

      {/* Four summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <FileSpreadsheet className="h-4 w-4 text-text-faint" strokeWidth={1.5} aria-hidden="true" />
            <span>Total Rows</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {summary.totalRows}
          </p>
          <p className="mt-1 text-xs text-text-muted">Processed from CSV</p>
        </Card>

        <Card className="border-primary/25 bg-primary-soft/35 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Matched</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {summary.matchedCount}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-primary">
            {formatPkr(summary.matchedPkr)}
          </p>
        </Card>

        <Card className="border-accent/30 bg-accent-soft/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-status-pending-text">
            <AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Unmatched</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {summary.unmatchedCount}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-status-pending-text">
            {formatPkr(summary.unmatchedPkr)}
          </p>
        </Card>

        <Card className="border-danger/25 bg-danger-soft/45 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-danger">
            <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Amount Mismatch</span>
          </div>
          <p className="tnum mt-2 text-2xl font-semibold text-text">
            {summary.mismatchCount}
          </p>
          <p className="tnum mt-1 text-xs font-medium text-danger">
            {formatPkr(summary.mismatchPkr)}
          </p>
        </Card>
      </div>

      {/* Tabs + Rows Table / Mobile Cards */}
      <Card padded={false}>
        <div className="px-4 pt-3 sm:px-5">
          <Tabs
            ariaLabel="Filter reconciliation rows"
            value={activeTab}
            onValueChange={setActiveTab}
            items={[
              { id: "all", label: `All (${summary.totalRows})` },
              { id: "matched", label: `Matched (${summary.matchedCount})` },
              { id: "unmatched", label: `Unmatched (${summary.unmatchedCount})` },
              { id: "mismatch", label: `Mismatch (${summary.mismatchCount})` },
              { id: "duplicates", label: `Duplicates (${summary.duplicateCount})` },
            ]}
          />
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />}
              title="No rows in this category"
              description="Switch tabs above to inspect other reconciliation rows."
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <>
            {/* Desktop table (768px+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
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
                    <th scope="col" className="py-3 pl-3 pr-5 text-right font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {filteredRows.map((row: ReconciliationRowItem) => (
                    <tr key={row.id} className="transition-colors hover:bg-bg/50">
                      <td className="tnum whitespace-nowrap py-3.5 pl-5 pr-3 text-xs font-medium text-text">
                        {row.trackingNumber}
                        {row.orderNo && (
                          <span className="ml-2 text-text-muted">
                            {row.orderNo}
                          </span>
                        )}
                      </td>
                      <td className="tnum whitespace-nowrap py-3.5 px-3 text-right text-sm font-medium text-text">
                        {formatPkr(row.settlementAmountPkr)}
                      </td>
                      <td className="tnum whitespace-nowrap py-3.5 px-3 text-right text-sm text-text-muted">
                        {row.orderAmountPkr !== null
                          ? formatPkr(row.orderAmountPkr)
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3 text-sm text-text">
                        {row.customerName ?? (
                          <span className="text-text-muted">Not found</span>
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
              {filteredRows.map((row: ReconciliationRowItem) => (
                <li key={row.id} className="space-y-2 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="tnum truncate text-xs font-semibold text-text">
                        {row.trackingNumber}
                      </p>
                      <p className="truncate text-sm text-text-muted">
                        {row.customerName ?? "No matching order"}
                        {row.orderNo ? ` · ${row.orderNo}` : ""}
                      </p>
                    </div>
                    <RowStatusPill status={row.status} />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-text-muted">
                      Settlement:{" "}
                      <strong className="tnum font-medium text-text">
                        {formatPkr(row.settlementAmountPkr)}
                      </strong>
                    </span>
                    <span className="text-text-muted">
                      Order:{" "}
                      <strong className="tnum font-medium text-text">
                        {row.orderAmountPkr !== null
                          ? formatPkr(row.orderAmountPkr)
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {/* Mark matched orders as Paid confirmation Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Mark matched orders as Paid?"
        description="Only matched orders will be updated. Unmatched, mismatched, and duplicate rows will not be changed."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfirmOpen(false);
                onConfirmMarkPaid();
              }}
              leftIcon={<Check className="h-4 w-4" strokeWidth={1.75} />}
            >
              Confirm ({summary.matchedCount}{" "}
              {summary.matchedCount === 1 ? "order" : "orders"})
            </Button>
          </>
        }
      >
        <div className="rounded-control border border-primary/20 bg-primary-soft/45 p-4 text-sm text-text">
          <p className="tnum font-medium">
            {summary.matchedCount}{" "}
            {summary.matchedCount === 1 ? "order" : "orders"} totaling{" "}
            {formatPkr(summary.matchedPkr)} will be marked as{" "}
            <strong className="text-primary">Paid</strong>.
          </p>
        </div>
      </Modal>
    </div>
  );
}
