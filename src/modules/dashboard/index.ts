import "server-only";

export { getDashboardStats } from "./service";
export type {
  DashboardData,
  DashboardStatId,
  DashboardStatItem,
  OrderOverviewPoint,
  RecentOrderItem,
} from "./types";

export {
  DashboardHeader,
  DashboardSkeleton,
  DashboardStatsGrid,
  DashboardView,
  OrderOverviewChart,
  RecentOrdersCard,
} from "./components";
