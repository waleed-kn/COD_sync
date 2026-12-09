/**
 * Dashboard KPI definitions:
 * - totalOrders = stats.total
 * - delivered   = byStatus.DELIVERED + byStatus.PAID
 * - returned    = byStatus.RETURNED
 * - codAmount   = stats.codAmount
 * - unmatched   = unmatched settlement rows from settlements uploaded in the window
 */

import { getOrdersPerDay, getOrderStats } from "@/modules/orders";
import { getUnmatchedCount } from "@/modules/reconciliation";
import { resolveRange } from "./range";
import { changePct } from "./trend";
import type { CardStat, DashboardData, RangeKey } from "./types";

const STATUS_BREAKDOWN_ORDER = [
  "PENDING",
  "SHIPPED",
  "DELIVERED",
  "PAID",
  "RETURNED",
] as const;

const pkHourFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Karachi",
});

function makeCardStat(value: number, previous: number): CardStat {
  return {
    value,
    previous,
    changePct: changePct(value, previous),
  };
}

export async function getDashboardStats(
  userId: string,
  options: { range: RangeKey; now?: Date }
): Promise<DashboardData> {
  const { range, now = new Date() } = options;
  const { days, from, to, prevFrom, prevTo } = resolveRange(range, now);

  const [
    currentOrders,
    previousOrders,
    perDay,
    currentUnmatched,
    previousUnmatched,
  ] = await Promise.all([
    getOrderStats(userId, from, to),
    getOrderStats(userId, prevFrom, prevTo),
    getOrdersPerDay(userId, from, days),
    getUnmatchedCount(userId, from, to),
    getUnmatchedCount(userId, prevFrom, prevTo),
  ]);

  const currentDelivered =
    currentOrders.byStatus.DELIVERED + currentOrders.byStatus.PAID;
  const previousDelivered =
    previousOrders.byStatus.DELIVERED + previousOrders.byStatus.PAID;

  return {
    range,
    days,
    from: from.toISOString(),
    to: to.toISOString(),
    cards: {
      totalOrders: makeCardStat(currentOrders.total, previousOrders.total),
      delivered: makeCardStat(currentDelivered, previousDelivered),
      returned: makeCardStat(
        currentOrders.byStatus.RETURNED,
        previousOrders.byStatus.RETURNED
      ),
      codAmount: makeCardStat(
        currentOrders.codAmount,
        previousOrders.codAmount
      ),
      unmatched: makeCardStat(currentUnmatched, previousUnmatched),
    },
    statusBreakdown: STATUS_BREAKDOWN_ORDER.map((status) => ({
      status,
      count: currentOrders.byStatus[status],
    })),
    perDay: perDay.map((entry) => ({
      day: entry.day,
      orders: entry.orders,
      returned: entry.returned,
    })),
  };
}

export function greetingFor(now: Date = new Date()): string {
  const hour = Number.parseInt(pkHourFormatter.format(now), 10);
  if (hour >= 5 && hour <= 11) {
    return "Good morning";
  }
  if (hour >= 12 && hour <= 16) {
    return "Good afternoon";
  }
  if (hour >= 17 && hour <= 21) {
    return "Good evening";
  }
  return "Hello";
}
