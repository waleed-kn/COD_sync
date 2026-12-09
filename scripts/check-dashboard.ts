import { PrismaClient, type OrderStatus } from "@prisma/client";

const PK_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type RangeKey = "7d" | "30d" | "90d";

const RANGE_DAYS: Record<RangeKey, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const ALL_STATUSES: OrderStatus[] = [
  "PENDING",
  "SHIPPED",
  "DELIVERED",
  "PAID",
  "RETURNED",
];

function startOfPakistanDayUtc(now: Date): Date {
  const shifted = new Date(now.getTime() + PK_OFFSET_MS);
  const utcMidnight = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate()
  );
  return new Date(utcMidnight - PK_OFFSET_MS);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

function parseRangeArg(raw: string | undefined): RangeKey {
  if (raw === "7d" || raw === "30d" || raw === "90d") {
    return raw;
  }
  return "30d";
}

interface WindowMetrics {
  from: Date;
  to: Date;
  totalOrders: number;
  byStatus: Record<OrderStatus, number>;
  delivered: number;
  returned: number;
  codAmount: number;
  unmatched: number;
}

async function computeWindow(
  prisma: PrismaClient,
  userId: string,
  from: Date,
  to: Date
): Promise<WindowMetrics> {
  const [orders, unmatched] = await Promise.all([
    prisma.order.findMany({
      where: {
        userId,
        createdAt: { gte: from, lt: to },
      },
      select: {
        status: true,
        totalAmount: true,
      },
    }),
    prisma.settlementRow.count({
      where: {
        userId,
        status: "UNMATCHED",
        settlement: {
          userId,
          uploadedAt: { gte: from, lt: to },
        },
      },
    }),
  ]);

  const byStatus: Record<OrderStatus, number> = {
    PENDING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    PAID: 0,
    RETURNED: 0,
  };

  let codAmount = 0;
  for (const order of orders) {
    byStatus[order.status] += 1;
    codAmount += order.totalAmount;
  }

  return {
    from,
    to,
    totalOrders: orders.length,
    byStatus,
    delivered: byStatus.DELIVERED + byStatus.PAID,
    returned: byStatus.RETURNED,
    codAmount,
    unmatched,
  };
}

function printWindow(title: string, m: WindowMetrics) {
  console.log(`\n=== ${title} ===`);
  console.log(`Window (UTC): [${m.from.toISOString()}, ${m.to.toISOString()})`);
  console.log(`Total orders:       ${m.totalOrders}`);
  console.log(
    `By status:          ${ALL_STATUSES.map((s) => `${s}=${m.byStatus[s]}`).join(", ")}`
  );
  console.log(`Delivered (D+P):    ${m.delivered}`);
  console.log(`Returned:           ${m.returned}`);
  console.log(`COD amount (PKR):   ${m.codAmount.toLocaleString("en-PK")}`);
  console.log(`Unmatched rows:     ${m.unmatched}`);
}

async function main() {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  const rangeArg = parseRangeArg(process.argv[3]);

  if (!emailArg) {
    console.error(
      "Usage: npx tsx --env-file=.env scripts/check-dashboard.ts <email> [7d|30d|90d]"
    );
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findUnique({
      where: { email: emailArg },
      select: { id: true, email: true },
    });

    if (!user) {
      console.error(`User not found for email: ${emailArg}`);
      process.exit(1);
    }

    const days = RANGE_DAYS[rangeArg];
    const todayStart = startOfPakistanDayUtc(new Date());
    const to = addDays(todayStart, 1);
    const from = addDays(to, -days);
    const prevTo = from;
    const prevFrom = addDays(from, -days);

    const [current, previous] = await Promise.all([
      computeWindow(prisma, user.id, from, to),
      computeWindow(prisma, user.id, prevFrom, prevTo),
    ]);

    console.log(`Dashboard Ground-Truth Check (${user.email}, range=${rangeArg}, days=${days})`);
    printWindow(`Current ${days}d Window`, current);
    printWindow(`Previous ${days}d Window`, previous);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("check-dashboard failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
