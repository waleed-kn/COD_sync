import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { Card } from "@/shared/components/ui";
import type { RecentReconciliationItem } from "./ui-types";

export interface RecentReconciliationsSectionProps {
  items: RecentReconciliationItem[];
}

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function RecentReconciliationsSection({
  items,
}: RecentReconciliationsSectionProps) {
  if (items.length === 0) return null;

  const latest = items[0];

  return (
    <section aria-labelledby="recent-reconciliations-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="recent-reconciliations-heading"
          className="text-base font-semibold text-text"
        >
          Recent Reconciliations
        </h2>
        <Link
          href="/reconcile"
          className="text-xs font-medium text-primary hover:text-primary-hover"
        >
          View all
        </Link>
      </div>

      {/* Latest summary highlight matching screenshot */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-text-muted">Total Rows</p>
          <p className="tnum mt-1.5 text-xl font-semibold text-text">
            {latest.totalRows}
          </p>
          <p className="mt-1 truncate text-[11px] text-text-muted">
            {latest.fileName}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Matched</span>
          </div>
          <p className="tnum mt-1.5 text-xl font-semibold text-text">
            {latest.matchedCount}
          </p>
          <p className="tnum mt-1 text-[11px] text-text-muted">
            {formatPkr(latest.matchedPkr)}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-status-pending-text">
            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Unmatched</span>
          </div>
          <p className="tnum mt-1.5 text-xl font-semibold text-text">
            {latest.unmatchedCount}
          </p>
          <p className="tnum mt-1 text-[11px] text-text-muted">
            {formatPkr(latest.unmatchedPkr)}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-danger">
            <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Amount Mismatch</span>
          </div>
          <p className="tnum mt-1.5 text-xl font-semibold text-text">
            {latest.mismatchCount}
          </p>
          <p className="tnum mt-1 text-[11px] text-text-muted">
            {formatPkr(latest.mismatchPkr)}
          </p>
        </Card>
      </div>

      {/* Recent files list */}
      <Card padded={false}>
        <ul className="divide-y divide-border/70">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/reconcile/${item.id}`}
                className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-bg/55 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"
                    aria-hidden="true"
                  >
                    <FileSpreadsheet className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text">
                      {item.fileName}
                    </p>
                    <p className="tnum text-xs text-text-muted">
                      {item.dateLabel} · {item.totalRows} rows
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="tnum inline-flex items-center rounded-full bg-status-delivered-bg px-2.5 py-0.5 font-medium text-status-delivered-text">
                    {item.matchedCount} matched
                  </span>
                  <span className="tnum inline-flex items-center rounded-full bg-status-pending-bg px-2.5 py-0.5 font-medium text-status-pending-text">
                    {item.unmatchedCount} unmatched
                  </span>
                  {item.mismatchCount > 0 && (
                    <span className="tnum inline-flex items-center rounded-full bg-status-returned-bg px-2.5 py-0.5 font-medium text-status-returned-text">
                      {item.mismatchCount} mismatch
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
