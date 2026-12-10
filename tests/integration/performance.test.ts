import { performance } from "node:perf_hooks";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { addDays, startOfPakistanDay } from "@/shared/lib/pk-date";

vi.mock("server-only", () => ({}));

const TEST_DB_URL = process.env.TEST_DATABASE_URL?.trim();

const STATUSES = [
  "PENDING",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "PAID",
] as const;

describe.skipIf(!TEST_DB_URL)("performance benchmarks (1,000 orders / 2,000-row CSV)", () => {
  let prisma: (typeof import("@/shared/db/prisma"))["prisma"];
  let ordersService: typeof import("@/modules/orders/service");
  let dashboardService: typeof import("@/modules/dashboard/service");
  let reconciliationService: typeof import("@/modules/reconciliation/service");

  let userId = "";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL!;
    process.env.DIRECT_URL = TEST_DB_URL!;

    const prismaMod = await import("@/shared/db/prisma");
    prisma = prismaMod.prisma;
    ordersService = await import("@/modules/orders/service");
    dashboardService = await import("@/modules/dashboard/service");
    reconciliationService = await import("@/modules/reconciliation/service");

    const user = await prisma.user.create({
      data: {
        name: "Perf Seller",
        email: `perf-${uniqueSuffix}@test.codsync.pk`,
        passwordHash: "test-hash",
      },
    });
    userId = user.id;

    // 200 customers via createMany
    const customerInputs = Array.from({ length: 200 }, (_, i) => ({
      userId,
      name: i === 42 ? "Target Customer Ayesha" : `Customer ${i + 1}`,
      phone: `92300${String(1000000 + i)}`,
    }));

    await prisma.customer.createMany({ data: customerInputs });

    const customers = await prisma.customer.findMany({
      where: { userId },
      select: { id: true, phone: true },
    });

    // 1,000 orders spread across 60 Pakistan days via createMany
    const todayStart = startOfPakistanDay();
    const twelveHoursMs = 12 * 60 * 60 * 1000;

    const orderInputs = Array.from({ length: 1000 }, (_, i) => {
      const num = String(i + 1).padStart(4, "0");
      const customer = customers[i % customers.length];
      const daysBack = (i % 60) + 1;
      return {
        userId,
        customerId: customer.id,
        product: `Product ${(i % 25) + 1}`,
        quantity: (i % 3) + 1,
        totalAmount: 1500 + (i % 20) * 150,
        address: `House ${i + 1}, Hayatabad, Peshawar`,
        courierName: "TCS",
        trackingNumber: `TCS-P${num}`,
        status: STATUSES[i % STATUSES.length],
        createdAt: new Date(
          addDays(todayStart, -daysBack).getTime() + twelveHoursMs
        ),
      };
    });

    await prisma.order.createMany({ data: orderInputs });
  }, 60_000);

  afterAll(async () => {
    if (!prisma) return;
    if (userId) {
      await prisma.user.deleteMany({ where: { id: userId } });
    }
    await prisma.$disconnect();
  }, 30_000);

  it("meets latency targets after warm-up", async () => {
    // 1. listOrders page 1 (no filter)
    await ordersService.listOrders(userId, { page: 1, pageSize: 20 });
    const tListStart = performance.now();
    const listRes = await ordersService.listOrders(userId, {
      page: 1,
      pageSize: 20,
    });
    const listMs = performance.now() - tListStart;
    console.log(`[perf] listOrders (page 1, no filter): ${listMs.toFixed(1)} ms`);
    expect(listRes.total).toBe(1000);
    expect(listMs).toBeLessThan(2000);

    // 2. listOrders with customer-name search
    await ordersService.listOrders(userId, {
      q: "Target Customer Ayesha",
      page: 1,
      pageSize: 20,
    });
    const tSearchStart = performance.now();
    const searchRes = await ordersService.listOrders(userId, {
      q: "Target Customer Ayesha",
      page: 1,
      pageSize: 20,
    });
    const searchMs = performance.now() - tSearchStart;
    console.log(`[perf] listOrders (customer search): ${searchMs.toFixed(1)} ms`);
    expect(searchRes.total).toBe(5);
    expect(searchMs).toBeLessThan(2000);

    // 3. getDashboardStats for 90d
    await dashboardService.getDashboardStats(userId, { range: "90d" });
    const tDashStart = performance.now();
    const dashRes = await dashboardService.getDashboardStats(userId, {
      range: "90d",
    });
    const dashMs = performance.now() - tDashStart;
    console.log(`[perf] getDashboardStats (90d): ${dashMs.toFixed(1)} ms`);
    expect(dashRes.cards.totalOrders.value).toBe(1000);
    expect(dashMs).toBeLessThan(2000);

    // 4. processSettlement of a 2,000-row CSV (1,000 matching, 500 unknown, 500 duplicates)
    const buildCsv = () => {
      const lines = ["CN Number,COD Amount"];
      for (let i = 0; i < 1000; i++) {
        const num = String(i + 1).padStart(4, "0");
        const amount = 1500 + (i % 20) * 150;
        lines.push(`TCS-P${num},${amount}`);
      }
      for (let i = 0; i < 500; i++) {
        lines.push(`UNKNOWN-P${String(i + 1).padStart(4, "0")},2000`);
      }
      for (let i = 0; i < 500; i++) {
        const num = String(i + 1).padStart(4, "0");
        const amount = 1500 + (i % 20) * 150;
        lines.push(`TCS-P${num},${amount}`);
      }
      return lines.join("\n");
    };

    const csvText = buildCsv();
    // Warm-up with a small 2-row settlement
    await reconciliationService.processSettlement(userId, {
      fileName: "warmup.csv",
      csvText: "CN Number,COD Amount\nTCS-P0001,1500\n",
      mapping: { tracking: "CN Number", amount: "COD Amount" },
    });

    const tReconStart = performance.now();
    const reconRes = await reconciliationService.processSettlement(userId, {
      fileName: "perf-2000.csv",
      csvText,
      mapping: { tracking: "CN Number", amount: "COD Amount" },
    });
    const reconMs = performance.now() - tReconStart;
    console.log(`[perf] processSettlement (2,000 rows): ${reconMs.toFixed(1)} ms`);
    expect(reconRes.summary.counts.MATCHED).toBe(1000);
    expect(reconRes.summary.counts.UNMATCHED).toBe(500);
    expect(reconRes.summary.counts.DUPLICATE).toBe(500);
    expect(reconMs).toBeLessThan(8000);
  }, 60_000);
});
