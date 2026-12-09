import type { OrderStatus, StatCardTone, StatCardTrend } from "@/shared/components/ui";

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
  trend: StatCardTrend;
}

export interface OrderOverviewPoint {
  date: string;
  delivered: number;
  returned: number;
}

export interface RecentOrderItem {
  id: string;
  orderNo: string;
  customerName: string;
  status: OrderStatus;
  amountPkr: number;
  dateLabel: string;
}

export interface DashboardData {
  dateRangeLabel: string;
  periodLabel: string;
  stats: DashboardStatItem[];
  overview: OrderOverviewPoint[];
  recentOrders: RecentOrderItem[];
}

export const MOCK_DASHBOARD_DATA: DashboardData = {
  dateRangeLabel: "Dec 1, 2026 – Dec 9, 2026",
  periodLabel: "Last 7 days",
  stats: [
    {
      id: "totalOrders",
      label: "Total Orders",
      value: "48",
      tone: "accent",
      trend: { direction: "up", value: "12%", label: "vs. last 7 days" },
    },
    {
      id: "delivered",
      label: "Delivered",
      value: "34",
      tone: "primary",
      trend: { direction: "up", value: "18%", label: "vs. last 7 days" },
    },
    {
      id: "returned",
      label: "Returned",
      value: "5",
      tone: "danger",
      trend: { direction: "down", value: "28%", label: "vs. last 7 days" },
    },
    {
      id: "codAmount",
      label: "COD Amount",
      value: "PKR 182,400",
      tone: "primary",
      trend: { direction: "up", value: "14%", label: "vs. last 7 days" },
    },
    {
      id: "unmatchedPayments",
      label: "Unmatched Payments",
      value: "3",
      tone: "accent",
      trend: { direction: "down", value: "50%", label: "vs. last 7 days" },
    },
  ],
  overview: [
    { date: "Dec 3", delivered: 12, returned: 3 },
    { date: "Dec 4", delivered: 19, returned: 7 },
    { date: "Dec 5", delivered: 18, returned: 6 },
    { date: "Dec 6", delivered: 26, returned: 10 },
    { date: "Dec 7", delivered: 30, returned: 12 },
    { date: "Dec 8", delivered: 29, returned: 11 },
    { date: "Dec 9", delivered: 35, returned: 15 },
  ],
  recentOrders: [
    {
      id: "ord-1048",
      orderNo: "#ORD-1048",
      customerName: "Ayesha Khan",
      status: "Delivered",
      amountPkr: 2800,
      dateLabel: "09 Dec",
    },
    {
      id: "ord-1047",
      orderNo: "#ORD-1047",
      customerName: "Usman Ali",
      status: "Shipped",
      amountPkr: 4200,
      dateLabel: "09 Dec",
    },
    {
      id: "ord-1046",
      orderNo: "#ORD-1046",
      customerName: "Sara Malik",
      status: "Pending",
      amountPkr: 1950,
      dateLabel: "08 Dec",
    },
    {
      id: "ord-1045",
      orderNo: "#ORD-1045",
      customerName: "Ali Raza",
      status: "Delivered",
      amountPkr: 3600,
      dateLabel: "08 Dec",
    },
    {
      id: "ord-1044",
      orderNo: "#ORD-1044",
      customerName: "Fatima Noor",
      status: "Returned",
      amountPkr: 2300,
      dateLabel: "07 Dec",
    },
  ],
};
