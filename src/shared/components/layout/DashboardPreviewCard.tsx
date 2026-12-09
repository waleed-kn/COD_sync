import { StatusBadge } from "@/shared/components/ui";
import type { PreviewOrderRow } from "@/shared/mock/marketing";

export interface DashboardPreviewCardProps {
  orders: PreviewOrderRow[];
}

export function DashboardPreviewCard({ orders }: DashboardPreviewCardProps) {
  return (
    <div
      aria-label="CODSync dashboard preview"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Stylized mini dark sidebar (640px+) */}
        <div
          aria-hidden="true"
          className="hidden sm:flex sm:col-span-3 flex-col gap-2 bg-sidebar p-4 text-sidebar-text"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-sand/20" />
            <span className="font-wordmark text-sm font-semibold text-sidebar-active-text">
              CODSync
            </span>
          </div>
          <div className="h-7 rounded-control bg-sidebar-active-bg px-2.5 flex items-center text-[11px] font-medium text-sidebar-active-text">
            Dashboard
          </div>
          <div className="h-7 rounded-control px-2.5 flex items-center text-[11px] text-sidebar-text/75">
            Orders
          </div>
          <div className="h-7 rounded-control px-2.5 flex items-center text-[11px] text-sidebar-text/75">
            Chat to Order
          </div>
          <div className="h-7 rounded-control px-2.5 flex items-center text-[11px] text-sidebar-text/75">
            Reconciliation
          </div>
        </div>

        {/* Stylized main preview pane */}
        <div className="bg-bg/75 p-4 sm:col-span-9 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-text">
                Good morning, Muhammad Waleed
              </p>
              <p className="text-[11px] text-text-muted">
                Here&apos;s what&apos;s happening with your store today.
              </p>
            </div>
            <span className="tnum hidden sm:inline-flex rounded-control border border-border bg-surface px-2.5 py-1 text-[11px] text-text-muted">
              Last 7 days
            </span>
          </div>

          {/* Mini KPI row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            <div className="min-w-0 rounded-control border border-border bg-surface p-2 sm:p-2.5">
              <p className="truncate text-[11px] text-text-muted">Total Orders</p>
              <p className="tnum mt-1 text-sm font-semibold text-text sm:text-base">48</p>
              <p className="tnum text-[10px] font-medium text-primary">↑ 12%</p>
            </div>
            <div className="min-w-0 rounded-control border border-border bg-surface p-2 sm:p-2.5">
              <p className="truncate text-[11px] text-text-muted">COD Amount</p>
              <p className="tnum mt-1 truncate text-sm font-semibold text-text sm:text-base">
                182,400
              </p>
              <p className="tnum text-[10px] font-medium text-primary">PKR</p>
            </div>
            <div className="min-w-0 rounded-control border border-border bg-surface p-2 sm:p-2.5">
              <p className="truncate text-[11px] text-text-muted">Unmatched</p>
              <p className="tnum mt-1 text-sm font-semibold text-text sm:text-base">3</p>
              <p className="tnum text-[10px] font-medium text-status-pending-text">
                Review
              </p>
            </div>
          </div>

          {/* CSS-only trend bars + mini orders */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="rounded-control border border-border bg-surface p-3 md:col-span-5">
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="font-medium text-text">Order Overview</span>
                <span className="flex items-center gap-2 text-[10px] text-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Delivered
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Returned
                  </span>
                </span>
              </div>
              <div
                aria-hidden="true"
                className="flex h-20 items-end justify-between gap-1.5 pt-2"
              >
                {[38, 56, 52, 72, 84, 78, 95].map((pct, i) => (
                  <div
                    key={i}
                    className="flex flex-1 flex-col items-center justify-end gap-0.5 h-full"
                  >
                    <div
                      className="w-full rounded-t bg-sage/60"
                      style={{ height: `${pct}%` }}
                    />
                    <div
                      className="w-full rounded-t bg-accent/65"
                      style={{ height: `${Math.round(pct * 0.22)}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-control border border-border bg-surface p-3 md:col-span-7">
              <p className="mb-2 text-[11px] font-medium text-text">
                Recent Orders
              </p>
              <ul className="divide-y divide-border/70">
                {orders.map((o) => (
                  <li
                    key={o.orderNo}
                    className="flex items-center justify-between gap-2 py-1.5 text-xs first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-text">{o.customer}</span>
                      <span className="tnum ml-1.5 text-[11px] text-text-faint">
                        {o.orderNo}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={o.status} />
                      <span className="tnum hidden sm:inline text-[11px] font-medium text-text">
                        {o.amount}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
