import * as React from "react";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { StatCard } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type { DashboardStatId, DashboardStatItem } from "@/shared/mock/dashboard";

const STAT_ICONS: Record<DashboardStatId, React.ReactNode> = {
  totalOrders: <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  delivered: <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  returned: <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  codAmount: <Banknote className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  unmatchedPayments: (
    <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.5} />
  ),
};

export interface DashboardStatsGridProps {
  stats: DashboardStatItem[];
}

export function DashboardStatsGrid({ stats }: DashboardStatsGridProps) {
  return (
    <section aria-label="Key store metrics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        {stats.map((stat, index) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            tone={stat.tone}
            trend={stat.trend}
            icon={STAT_ICONS[stat.id]}
            className={cn(index === 4 && "col-span-2 sm:col-span-1")}
          />
        ))}
      </div>
    </section>
  );
}
