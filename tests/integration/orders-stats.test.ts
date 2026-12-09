import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const TEST_DB_URL = process.env.TEST_DATABASE_URL?.trim();

describe.skipIf(!TEST_DB_URL)("orders & reconciliation stats integration", () => {
  let prisma: (typeof import("@/shared/db/prisma"))["prisma"];
  let ordersService: typeof import("@/modules/orders/service");
  let reconciliationService: typeof import("@/modules/reconciliation/service");

  let userAId = "";
  let userBId = "";

  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  beforeAll(async () => {
    // Safety guard: point Prisma strictly at TEST_DATABASE_URL before importing it
    process.env.DATABASE_URL = TEST_DB_URL!;
    process.env.DIRECT_URL = TEST_DB_URL!;

    const prismaMod = await import("@/shared/db/prisma");
    prisma = prismaMod.prisma;
    ordersService = await import("@/modules/orders/service");
    reconciliationService = await import("@/modules/reconciliation/service");

    const [userA, userB] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Stats Seller A",
          email: `stats-a-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash-not-for-login",
        },
      }),
      prisma.user.create({
        data: {
          name: "Stats Seller B",
          email: `stats-b-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash-not-for-login",
        },
      }),
    ]);

    userAId = userA.id;
    userBId = userB.id;

    const customerA = await prisma.customer.create({
      data: {
        userId: userAId,
        name: "Ayesha Test",
        phone: "923001239999",
      },
    });

    await prisma.order.createMany({
      data: [
        {
          userId: userAId,
          customerId: customerA.id,
          product: "Suit 1",
          quantity: 1,
          totalAmount: 1000,
          address: "Peshawar",
          status: "DELIVERED",
          // 2026-12-08 23:59 PKT -> Pakistan day 2026-12-08
          createdAt: new Date("2026-12-08T18:59:00Z"),
        },
        {
          userId: userAId,
          customerId: customerA.id,
          product: "Suit 2",
          quantity: 1,
          totalAmount: 2000,
          address: "Lahore",
          status: "RETURNED",
          // 2026-12-09 00:00 PKT -> Pakistan day 2026-12-09
          createdAt: new Date("2026-12-08T19:00:00Z"),
        },
        {
          userId: userAId,
          customerId: customerA.id,
          product: "Suit 3",
          quantity: 1,
          totalAmount: 3000,
          address: "Karachi",
          status: "SHIPPED",
          // 2026-12-09 00:30 PKT -> Pakistan day 2026-12-09
          createdAt: new Date("2026-12-08T19:30:00Z"),
        },
      ],
    });

    // Settlement inside range [2026-12-07T19:00:00Z, 2026-12-09T19:00:00Z)
    await prisma.settlement.create({
      data: {
        userId: userAId,
        fileName: "in-range.csv",
        uploadedAt: new Date("2026-12-08T20:00:00Z"),
        rows: {
          createMany: {
            data: [
              {
                userId: userAId,
                trackingNumber: "UNM-1",
                amount: 1500,
                status: "UNMATCHED",
              },
              {
                userId: userAId,
                trackingNumber: "UNM-2",
                amount: 1800,
                status: "UNMATCHED",
              },
              {
                userId: userAId,
                trackingNumber: "MAT-1",
                amount: 1000,
                status: "MATCHED",
              },
            ],
          },
        },
      },
    });

    // Settlement outside range (at exact `to` boundary -> must be excluded)
    await prisma.settlement.create({
      data: {
        userId: userAId,
        fileName: "out-of-range.csv",
        uploadedAt: new Date("2026-12-09T19:00:00Z"),
        rows: {
          createMany: {
            data: [
              {
                userId: userAId,
                trackingNumber: "UNM-OUT",
                amount: 900,
                status: "UNMATCHED",
              },
            ],
          },
        },
      },
    });
  });

  afterAll(async () => {
    if (!prisma) return;
    const ids = [userAId, userBId].filter(Boolean);
    if (ids.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
    await prisma.$disconnect();
  });

  it("buckets ordersPerDay by Pakistan day (UTC+5) and isolates user B", async () => {
    const from = new Date("2026-12-07T19:00:00Z"); // 2026-12-08 00:00 PKT

    const seriesA = await ordersService.getOrdersPerDay(userAId, from, 2);
    expect(seriesA).toEqual([
      { day: "2026-12-08", orders: 1, returned: 0 },
      { day: "2026-12-09", orders: 2, returned: 1 },
    ]);

    const seriesB = await ordersService.getOrdersPerDay(userBId, from, 2);
    expect(seriesB).toEqual([
      { day: "2026-12-08", orders: 0, returned: 0 },
      { day: "2026-12-09", orders: 0, returned: 0 },
    ]);
  });

  it("respects [from, to) bounds in getOrderStats and isolates user B", async () => {
    // Only 2026-12-08 PKT (from inclusive, to exclusive -> excludes 19:00:00Z)
    const day8Stats = await ordersService.getOrderStats(
      userAId,
      new Date("2026-12-07T19:00:00Z"),
      new Date("2026-12-08T19:00:00Z")
    );
    expect(day8Stats).toEqual({
      total: 1,
      byStatus: {
        PENDING: 0,
        SHIPPED: 0,
        DELIVERED: 1,
        RETURNED: 0,
        PAID: 0,
      },
      codAmount: 1000,
    });

    // Only 2026-12-09 PKT (from inclusive -> includes 19:00:00Z and 19:30:00Z)
    const day9Stats = await ordersService.getOrderStats(
      userAId,
      new Date("2026-12-08T19:00:00Z"),
      new Date("2026-12-09T19:00:00Z")
    );
    expect(day9Stats).toEqual({
      total: 2,
      byStatus: {
        PENDING: 0,
        SHIPPED: 1,
        DELIVERED: 0,
        RETURNED: 1,
        PAID: 0,
      },
      codAmount: 5000,
    });

    const statsB = await ordersService.getOrderStats(
      userBId,
      new Date("2026-12-07T19:00:00Z"),
      new Date("2026-12-09T19:00:00Z")
    );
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
  });

  it("counts UNMATCHED settlement rows inside [from, to) only for the owning seller", async () => {
    const from = new Date("2026-12-07T19:00:00Z");
    const to = new Date("2026-12-09T19:00:00Z");

    const countA = await reconciliationService.getUnmatchedCount(
      userAId,
      from,
      to
    );
    expect(countA).toBe(2);

    const countB = await reconciliationService.getUnmatchedCount(
      userBId,
      from,
      to
    );
    expect(countB).toBe(0);
  });
});
