import Link from "next/link";
import { MessageSquareText, Package, Plus } from "lucide-react";
import { EmptyState } from "@/shared/components/ui";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardStatsGrid } from "./DashboardStatsGrid";
import { OrderOverviewChart } from "./OrderOverviewChart";
import { OrdersByStatusCard } from "./OrdersByStatusCard";
import { RecentOrdersCard } from "./RecentOrdersCard";
import type { DashboardViewData } from "./ui-types";

export interface DashboardViewProps {
  data: DashboardViewData;
  hasAnyOrders: boolean;
}

export function DashboardView({ data, hasAnyOrders }: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <DashboardHeader
        greeting={data.greeting}
        firstName={data.firstName}
        activeRange={data.range}
      />

      {!hasAnyOrders ? (
        <EmptyState
          icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders yet. Add your first order."
          description="Capture orders from WhatsApp chats, add them manually, or import a CSV to start tracking COD payments."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/orders/new"
                className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
              >
                <Plus
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Add Order</span>
              </Link>
              <Link
                href="/capture"
                className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-bg hover:text-text"
              >
                <MessageSquareText
                  className="h-[18px] w-[18px] text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Chat to Order</span>
              </Link>
            </div>
          }
        />
      ) : (
        <>
          <DashboardStatsGrid stats={data.stats} />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <OrderOverviewChart
                data={data.overview}
                days={data.days}
                periodLabel={data.periodLabel}
              />
            </div>

            <div className="space-y-5 lg:col-span-5">
              <OrdersByStatusCard items={data.statusBreakdown} />
              <RecentOrdersCard orders={data.recentOrders} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
