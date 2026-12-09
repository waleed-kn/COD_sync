import "server-only";

export { parseRange } from "./range";
export { getDashboardStats, greetingFor } from "./service";
export type { CardStat, DashboardData, RangeKey } from "./types";

export {
  DashboardHeader,
  DashboardSkeleton,
  DashboardStatsGrid,
  DashboardView,
  OrderOverviewChart,
  OrdersByStatusCard,
  RecentOrdersCard,
} from "./components";
export type {
  DashboardStatId,
  DashboardStatItem,
  DashboardViewData,
  OrderOverviewPoint,
  RecentOrderItem,
  StatusBreakdownItem,
} from "./components/ui-types";
