import type {
  OrderStatus,
  StatCardTone,
  StatCardTrend,
} from "@/shared/components/ui";
import type { RangeKey } from "../types";

export type DashboardStatId =
  | "totalOrders"
  | "delivered"
  | "returned"
  | "codAmount"
  | "unmatchedPayments";

export interface DashboardStatItem {
  id: DashboardStatId;
  label: string;
  value: string;
  tone: StatCardTone;
  trend?: StatCardTrend;
}

export interface OrderOverviewPoint {
  day: string;
  label: string;
  fullDate: string;
  orders: number;
  returned: number;
}

export interface StatusBreakdownItem {
  status: "PENDING" | "SHIPPED" | "DELIVERED" | "PAID" | "RETURNED";
  label: string;
  count: number;
}

export interface RecentOrderItem {
  id: string;
  orderNo: string;
  customerName: string;
  status: OrderStatus;
  amountPkr: number;
  dateLabel: string;
}

export interface DashboardViewData {
  greeting: string;
  firstName: string;
  range: RangeKey;
  days: number;
  periodLabel: string;
  stats: DashboardStatItem[];
  overview: OrderOverviewPoint[];
  statusBreakdown: StatusBreakdownItem[];
  recentOrders: RecentOrderItem[];
}
