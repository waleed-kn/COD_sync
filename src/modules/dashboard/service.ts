import { getOrderStats } from "@/modules/orders";
import type { DashboardData } from "./types";

function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
  }).format(date);
}

function formatRangeDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export async function getDashboardStats(userId: string): Promise<DashboardData> {
  const stats = await getOrderStats(userId);
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);

  return {
    dateRangeLabel: `${formatRangeDate(weekAgo)} – ${formatRangeDate(now)}`,
    periodLabel: "Last 7 days",
    stats: [
      {
        id: "totalOrders",
        label: "Total Orders",
        value: stats.totalOrders.toLocaleString("en-PK"),
        tone: "accent",
      },
      {
        id: "delivered",
        label: "Delivered",
        value: stats.deliveredOrders.toLocaleString("en-PK"),
        tone: "primary",
      },
      {
        id: "returned",
        label: "Returned",
        value: stats.returnedOrders.toLocaleString("en-PK"),
        tone: "danger",
      },
      {
        id: "codAmount",
        label: "COD Amount",
        value: `PKR ${stats.codAmountPkr.toLocaleString("en-PK")}`,
        tone: "primary",
      },
      {
        id: "unmatchedPayments",
        label: "Unmatched Payments",
        value: "0",
        tone: "accent",
      },
    ],
    overview: stats.last7Days,
    recentOrders: stats.recentOrders.map((order) => ({
      id: order.id,
      orderNo: `#ORD-${order.orderNo}`,
      customerName: order.customer.name,
      status: order.status,
      amountPkr: order.totalAmount,
      dateLabel: formatShortDate(order.createdAt),
    })),
  };
}
