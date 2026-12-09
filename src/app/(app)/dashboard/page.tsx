import { requireUser } from "@/modules/auth";
import {
  DashboardView,
  getDashboardStats,
  greetingFor,
  parseRange,
  type CardStat,
  type DashboardViewData,
  type StatusBreakdownItem,
} from "@/modules/dashboard";
import { listOrders } from "@/modules/orders";
import type { StatCardTrend } from "@/shared/components/ui";

const pkrNumberFormatter = new Intl.NumberFormat("en-PK");

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const STATUS_LABELS: Record<StatusBreakdownItem["status"], string> = {
  PENDING: "Pending",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  PAID: "Paid",
  RETURNED: "Returned",
};

function dayKeyToDate(dayKey: string): Date {
  const [year, month, day] = dayKey.split("-").map(Number);
  // Noon UTC is 17:00 PKT on the exact same calendar date
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1, 12, 0, 0));
}

function getFirstName(name: string | null | undefined, email: string): string {
  const trimmed = (name ?? "").trim();
  if (trimmed.length > 0) {
    return trimmed.split(/\s+/)[0] ?? trimmed;
  }
  return email.split("@")[0] ?? "Seller";
}

function buildTrend(
  stat: CardStat,
  days: number,
  invertGood = false
): StatCardTrend {
  if (stat.changePct === null) {
    return {
      direction: "neutral",
      tone: "neutral",
      value: stat.value > 0 ? "New" : "No data yet",
    };
  }

  if (stat.changePct === 0) {
    return {
      direction: "neutral",
      tone: "neutral",
      value: "No change",
      label: `vs. previous ${days} days`,
    };
  }

  const isIncrease = stat.changePct > 0;
  const tone: "positive" | "negative" = invertGood
    ? isIncrease
      ? "negative"
      : "positive"
    : isIncrease
      ? "positive"
      : "negative";

  return {
    direction: isIncrease ? "up" : "down",
    tone,
    value: `${Math.abs(stat.changePct)}%`,
    label: `vs. previous ${days} days`,
  };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const range = parseRange(params.range);

  const [dashboard, recent] = await Promise.all([
    getDashboardStats(user.id, { range }),
    listOrders(user.id, { page: 1, pageSize: 5 }),
  ]);

  const viewData: DashboardViewData = {
    greeting: greetingFor(),
    firstName: getFirstName(user.name, user.email),
    range: dashboard.range,
    days: dashboard.days,
    periodLabel: `Last ${dashboard.days} days`,
    stats: [
      {
        id: "totalOrders",
        label: "Total Orders",
        value: pkrNumberFormatter.format(dashboard.cards.totalOrders.value),
        tone: "accent",
        trend: buildTrend(dashboard.cards.totalOrders, dashboard.days),
      },
      {
        id: "delivered",
        label: "Delivered",
        value: pkrNumberFormatter.format(dashboard.cards.delivered.value),
        tone: "primary",
        trend: buildTrend(dashboard.cards.delivered, dashboard.days),
      },
      {
        id: "returned",
        label: "Returned",
        value: pkrNumberFormatter.format(dashboard.cards.returned.value),
        tone: "danger",
        trend: buildTrend(dashboard.cards.returned, dashboard.days, true),
      },
      {
        id: "codAmount",
        label: "COD Amount",
        value: `PKR ${pkrNumberFormatter.format(dashboard.cards.codAmount.value)}`,
        tone: "primary",
        trend: buildTrend(dashboard.cards.codAmount, dashboard.days),
      },
      {
        id: "unmatchedPayments",
        label: "Unmatched Payments",
        value: pkrNumberFormatter.format(dashboard.cards.unmatched.value),
        tone: "accent",
        trend: buildTrend(dashboard.cards.unmatched, dashboard.days, true),
      },
    ],
    overview: dashboard.perDay.map((entry) => {
      const dateObj = dayKeyToDate(entry.day);
      return {
        day: entry.day,
        label: shortDateFormatter.format(dateObj),
        fullDate: fullDateFormatter.format(dateObj),
        orders: entry.orders,
        returned: entry.returned,
      };
    }),
    statusBreakdown: dashboard.statusBreakdown.map((item) => {
      const status = item.status as StatusBreakdownItem["status"];
      return {
        status,
        label: STATUS_LABELS[status],
        count: item.count,
      };
    }),
    recentOrders: recent.items.map((order) => ({
      id: order.id,
      orderNo: `#ORD-${order.orderNo}`,
      customerName: order.customer.name,
      status: order.status,
      amountPkr: order.totalAmount,
      dateLabel: shortDateFormatter.format(order.createdAt),
    })),
  };

  return <DashboardView data={viewData} hasAnyOrders={recent.total > 0} />;
}
