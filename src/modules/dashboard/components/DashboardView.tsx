import Link from "next/link";
import { AlertCircle, Package, Plus } from "lucide-react";
import { EmptyState } from "@/shared/components/ui";
import type { DashboardData } from "@/shared/mock/dashboard";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DashboardStatsGrid } from "./DashboardStatsGrid";
import { OrderOverviewChart } from "./OrderOverviewChart";
import { RecentOrdersCard } from "./RecentOrdersCard";

export interface DashboardViewProps {
  sellerName: string;
  data: DashboardData | null;
  isLoading?: boolean;
  error?: string | null;
}

export function DashboardView({
  sellerName,
  data,
  isLoading = false,
  error = null,
}: DashboardViewProps) {
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="space-y-6">
        <DashboardHeader
          sellerName={sellerName}
          dateRangeLabel="Last 7 days"
        />
        <EmptyState
          icon={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
          title="Could not load dashboard"
          description={error}
          action={
            <Link
              href="/dashboard"
              className="inline-flex h-11 sm:h-10 items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
            >
              Try again
            </Link>
          }
        />
      </div>
    );
  }

  const isEmpty = !data || data.recentOrders.length === 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        sellerName={sellerName}
        dateRangeLabel={data?.dateRangeLabel ?? "Last 7 days"}
      />

      {isEmpty ? (
        <EmptyState
          icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders yet. Add your first order."
          description="Capture orders from WhatsApp chats, add them manually, or import a CSV to start tracking COD payments."
          action={
            <Link
              href="/orders"
              className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
            >
              <Plus className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span>Add Order</span>
            </Link>
          }
        />
      ) : (
        <>
          <DashboardStatsGrid stats={data.stats} />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <OrderOverviewChart
                data={data.overview}
                periodLabel={data.periodLabel}
              />
            </div>
            <div className="lg:col-span-5">
              <RecentOrdersCard orders={data.recentOrders} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
