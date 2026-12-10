import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/shared/lib/errors";

vi.mock("server-only", () => ({}));

/**
 * Full Tenant Isolation Matrix (Seller B acting with Seller A's identifiers)
 *
 * | Module         | Function                    | Expected Behavior for Seller B                    |
 * |----------------|-----------------------------|---------------------------------------------------|
 * | customers      | upsertCustomerByPhone       | Creates separate Customer for B; A untouched      |
 * | customers      | upsertManyCustomersByPhone  | Returns B's customerId; never A's                 |
 * | orders         | getOrderDetail              | Throws NotFoundError                              |
 * | orders         | updateOrder                 | Throws NotFoundError                              |
 * | orders         | deleteOrder                 | Throws NotFoundError                              |
 * | orders         | changeStatus                | Throws NotFoundError                              |
 * | orders         | listOrders                  | Returns { items: [], total: 0 }                   |
 * | orders         | findOrdersByTracking        | Returns []                                        |
 * | orders         | getOrderSummaries           | Returns []                                        |
 * | orders         | markOrdersPaid              | Returns 0; A's orders keep original status        |
 * | orders         | getOrderStats               | Returns total 0, codAmount 0, all statuses 0      |
 * | orders         | getOrdersPerDay             | All days have orders 0, returned 0                |
 * | reconciliation | listSettlements             | Returns []                                        |
 * | reconciliation | getSettlementResult         | Throws NotFoundError                              |
 * | reconciliation | previewPaid                 | Throws NotFoundError                              |
 * | reconciliation | applyPaid                   | Throws NotFoundError                              |
 * | reconciliation | getUnmatchedCount           | Returns 0                                         |
 * | dashboard      | getDashboardStats           | All cards 0, breakdown 0, perDay 0                |
 * | ai-capture     | AiExtraction quota isolation| B has 0 AiExtraction rows despite A's usage       |
 * |                | (Phase 4 service TBD)       |                                                   |
 */

const TEST_DB_URL = process.env.TEST_DATABASE_URL?.trim();

describe.skipIf(!TEST_DB_URL)("full cross-module tenant isolation", () => {
  let prisma: (typeof import("@/shared/db/prisma"))["prisma"];
  let customersService: typeof import("@/modules/customers/service");
  let ordersService: typeof import("@/modules/orders/service");
  let reconciliationService: typeof import("@/modules/reconciliation/service");
  let dashboardService: typeof import("@/modules/dashboard/service");

  let userAId = "";
  let userBId = "";
  let customerAId = "";
  let orderAIds: string[] = [];
  let settlementAId = "";

  const sharedPhone = "923009998877";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const t1 = `ISO-${uniqueSuffix}-1`.toUpperCase();
  const t2 = `ISO-${uniqueSuffix}-2`.toUpperCase();
  const t3 = `ISO-${uniqueSuffix}-3`.toUpperCase();

  let snapshotA: string = "";

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL!;
    process.env.DIRECT_URL = TEST_DB_URL!;

    const prismaMod = await import("@/shared/db/prisma");
    prisma = prismaMod.prisma;
    customersService = await import("@/modules/customers/service");
    ordersService = await import("@/modules/orders/service");
    reconciliationService = await import("@/modules/reconciliation/service");
    dashboardService = await import("@/modules/dashboard/service");

    const [userA, userB] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Full Iso Seller A",
          email: `full-iso-a-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash",
        },
      }),
      prisma.user.create({
        data: {
          name: "Full Iso Seller B",
          email: `full-iso-b-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash",
        },
      }),
    ]);

    userAId = userA.id;
    userBId = userB.id;

    // Seed Seller A: 3 orders with trackings
    const o1 = await ordersService.createOrder(userAId, {
      customerName: "Ayesha Seller A",
      phone: sharedPhone,
      address: "House 1, Hayatabad, Peshawar",
      product: "Lawn Suit",
      quantity: 1,
      totalAmount: 2500,
      courierName: "TCS",
      trackingNumber: t1,
    });
    const o2 = await ordersService.createOrder(userAId, {
      customerName: "Bilal Seller A",
      phone: "923009998878",
      address: "House 2, Gulberg, Lahore",
      product: "Hoodie",
      quantity: 1,
      totalAmount: 3000,
      courierName: "TCS",
      trackingNumber: t2,
    });
    const o3 = await ordersService.createOrder(userAId, {
      customerName: "Sara Seller A",
      phone: "923009998879",
      address: "House 3, Clifton, Karachi",
      product: "Handbag",
      quantity: 1,
      totalAmount: 1800,
      courierName: "TCS",
      trackingNumber: t3,
    });

    await ordersService.changeStatus(userAId, o1.id, "DELIVERED");
    await ordersService.changeStatus(userAId, o2.id, "SHIPPED");
    await ordersService.changeStatus(userAId, o3.id, "RETURNED");

    customerAId = o1.customerId;
    orderAIds = [o1.id, o2.id, o3.id];

    // Seed Seller A: settlement with MATCHED, AMOUNT_MISMATCH, UNMATCHED, DUPLICATE
    const csvText = [
      "CN Number,COD Amount",
      `${t1},2500`,
      `${t2},2800`,
      `UNKNOWN-${uniqueSuffix},1500`,
      `${t1},2500`,
    ].join("\n");

    const settlementRes = await reconciliationService.processSettlement(
      userAId,
      {
        fileName: "iso-settlement.csv",
        csvText,
        mapping: { tracking: "CN Number", amount: "COD Amount" },
      }
    );
    settlementAId = settlementRes.settlementId;

    // Seed Seller A: AiExtraction usage rows
    await prisma.aiExtraction.createMany({
      data: [
        { userId: userAId, provider: "groq", success: true, latencyMs: 320 },
        { userId: userAId, provider: "groq", success: false, latencyMs: 410 },
      ],
    });

    snapshotA = await captureSellerASnapshot();
  });

  async function captureSellerASnapshot(): Promise<string> {
    const [customers, orders, settlements, rows, aiCount] = await Promise.all([
      prisma.customer.findMany({
        where: { userId: userAId },
        orderBy: { phone: "asc" },
        select: { id: true, name: true, phone: true },
      }),
      prisma.order.findMany({
        where: { userId: userAId },
        orderBy: { id: "asc" },
        select: {
          id: true,
          status: true,
          totalAmount: true,
          trackingNumber: true,
          customerId: true,
        },
      }),
      prisma.settlement.findMany({
        where: { userId: userAId },
        orderBy: { id: "asc" },
        select: { id: true, fileName: true },
      }),
      prisma.settlementRow.findMany({
        where: { userId: userAId },
        orderBy: { id: "asc" },
        select: {
          id: true,
          trackingNumber: true,
          amount: true,
          expectedAmount: true,
          status: true,
          orderId: true,
        },
      }),
      prisma.aiExtraction.count({ where: { userId: userAId } }),
    ]);

    return JSON.stringify({ customers, orders, settlements, rows, aiCount });
  }

  afterAll(async () => {
    if (!prisma) return;
    const ids = [userAId, userBId].filter(Boolean);
    if (ids.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
    await prisma.$disconnect();
  });

  it("blocks Seller B from reading or mutating any of Seller A's data across all modules", async () => {
    const now = new Date();
    const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const to = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // 1. Customers module
    const custB = await customersService.upsertCustomerByPhone(userBId, {
      name: "B Overwrite Attempt",
      phone: sharedPhone,
    });
    expect(custB.id).not.toBe(customerAId);

    const mapB = await customersService.upsertManyCustomersByPhone(userBId, [
      { name: "B Bulk Overwrite", phone: sharedPhone },
    ]);
    expect(mapB.get(sharedPhone)).toBe(custB.id);
    expect(mapB.get(sharedPhone)).not.toBe(customerAId);

    // 2. Orders module
    await expect(
      ordersService.getOrderDetail(userBId, orderAIds[0])
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.updateOrder(userBId, orderAIds[0], {
        customerName: "Hijacked",
        phone: sharedPhone,
        address: "Hijacked Address",
        product: "Hijacked",
        quantity: 1,
        totalAmount: 1,
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.deleteOrder(userBId, orderAIds[0])
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.changeStatus(userBId, orderAIds[0], "PAID")
    ).rejects.toBeInstanceOf(NotFoundError);

    const listB = await ordersService.listOrders(userBId, {
      page: 1,
      pageSize: 20,
    });
    expect(listB.items).toEqual([]);
    expect(listB.total).toBe(0);

    const trackingsB = await ordersService.findOrdersByTracking(userBId, [
      t1,
      t2,
      t3,
    ]);
    expect(trackingsB).toEqual([]);

    const summariesB = await ordersService.getOrderSummaries(
      userBId,
      orderAIds
    );
    expect(summariesB).toEqual([]);

    const paidCountB = await ordersService.markOrdersPaid(userBId, orderAIds);
    expect(paidCountB).toBe(0);

    const statsB = await ordersService.getOrderStats(userBId, from, to);
    expect(statsB).toEqual({
      total: 0,
      byStatus: {
        PENDING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        RETURNED: 0,
        PAID: 0,
      },
      codAmount: 0,
    });

    const perDayB = await ordersService.getOrdersPerDay(userBId, from, 7);
    expect(perDayB.every((d) => d.orders === 0 && d.returned === 0)).toBe(true);

    // 3. Reconciliation module
    expect(await reconciliationService.listSettlements(userBId)).toEqual([]);

    await expect(
      reconciliationService.getSettlementResult(userBId, settlementAId)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      reconciliationService.previewPaid(userBId, settlementAId)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      reconciliationService.applyPaid(userBId, settlementAId)
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(
      await reconciliationService.getUnmatchedCount(userBId, from, to)
    ).toBe(0);

    // 4. Dashboard module
    const dashB = await dashboardService.getDashboardStats(userBId, {
      range: "30d",
      now,
    });
    expect(dashB.cards.totalOrders.value).toBe(0);
    expect(dashB.cards.delivered.value).toBe(0);
    expect(dashB.cards.returned.value).toBe(0);
    expect(dashB.cards.codAmount.value).toBe(0);
    expect(dashB.cards.unmatched.value).toBe(0);
    expect(dashB.statusBreakdown.every((s) => s.count === 0)).toBe(true);
    expect(dashB.perDay.every((d) => d.orders === 0 && d.returned === 0)).toBe(
      true
    );

    // 5. AI Extraction quota isolation
    const bAiCount = await prisma.aiExtraction.count({
      where: { userId: userBId },
    });
    expect(bAiCount).toBe(0);

    // 6. Seller A's data is byte-for-byte unchanged
    const afterSnapshotA = await captureSellerASnapshot();
    expect(afterSnapshotA).toBe(snapshotA);
  });
});
