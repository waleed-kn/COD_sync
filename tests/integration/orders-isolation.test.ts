import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ConflictError, NotFoundError } from "@/shared/lib/errors";

// Allow importing modules that transitively import "server-only" (e.g. customers index)
vi.mock("server-only", () => ({}));

const TEST_DB_URL = process.env.TEST_DATABASE_URL?.trim();

describe.skipIf(!TEST_DB_URL)("orders tenant isolation (NFR-2)", () => {
  let prisma: (typeof import("@/shared/db/prisma"))["prisma"];
  let ordersService: typeof import("@/modules/orders/service");

  let userAId = "";
  let userBId = "";
  let orderA1Id = "";
  let orderA2Id = "";

  const sharedPhone = "923001234567";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  beforeAll(async () => {
    // Safety guard: point Prisma strictly at TEST_DATABASE_URL before importing it
    process.env.DATABASE_URL = TEST_DB_URL!;
    process.env.DIRECT_URL = TEST_DB_URL!;

    const prismaMod = await import("@/shared/db/prisma");
    prisma = prismaMod.prisma;
    ordersService = await import("@/modules/orders/service");

    const [userA, userB] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Seller A",
          email: `seller-a-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash-not-for-login",
        },
      }),
      prisma.user.create({
        data: {
          name: "Seller B",
          email: `seller-b-${uniqueSuffix}@test.codsync.pk`,
          passwordHash: "test-hash-not-for-login",
        },
      }),
    ]);

    userAId = userA.id;
    userBId = userB.id;

    const orderA1 = await ordersService.createOrder(userAId, {
      customerName: "Ayesha Khan",
      phone: sharedPhone,
      address: "House 14, Block C, Model Town, Lahore",
      product: "Lawn Suit",
      quantity: 1,
      totalAmount: 2800,
      courierName: "TCS Express",
      trackingNumber: "ISO-1",
    });

    const orderA2 = await ordersService.createOrder(userAId, {
      customerName: "Usman Ali",
      phone: "923219876543",
      address: "Flat 6, Clifton Block 4, Karachi",
      product: "Sneakers",
      quantity: 1,
      totalAmount: 4200,
      courierName: "PostEx",
      trackingNumber: "ISO-2",
    });

    orderA1Id = orderA1.id;
    orderA2Id = orderA2.id;
  });

  afterAll(async () => {
    if (prisma) {
      const ids = [userAId, userBId].filter(Boolean);
      if (ids.length > 0) {
        await prisma.user.deleteMany({ where: { id: { in: ids } } });
      }
      await prisma.$disconnect();
    }
  });

  it("blocks Seller B from reading, updating, deleting, or changing status of Seller A's orders", async () => {
    await expect(
      ordersService.getOrderDetail(userBId, orderA1Id)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.updateOrder(userBId, orderA1Id, {
        customerName: "Tampered",
        phone: sharedPhone,
        address: "Tampered Address, Lahore",
        product: "Tampered Product",
        quantity: 1,
        totalAmount: 100,
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.deleteOrder(userBId, orderA1Id)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      ordersService.changeStatus(userBId, orderA1Id, "DELIVERED")
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("returns empty results for Seller B on listOrders, findOrdersByTracking, and markOrdersPaid", async () => {
    const listed = await ordersService.listOrders(userBId, {});
    expect(listed.total).toBe(0);
    expect(listed.items).toEqual([]);

    const tracked = await ordersService.findOrdersByTracking(userBId, [
      "ISO-1",
    ]);
    expect(tracked).toEqual([]);

    const paidCount = await ordersService.markOrdersPaid(userBId, [
      orderA1Id,
      orderA2Id,
    ]);
    expect(paidCount).toBe(0);

    // Confirm Seller A's orders kept their original PENDING status
    const detailA1 = await ordersService.getOrderDetail(userAId, orderA1Id);
    const detailA2 = await ordersService.getOrderDetail(userAId, orderA2Id);
    expect(detailA1.order.status).toBe("PENDING");
    expect(detailA2.order.status).toBe("PENDING");
  });

  it("enforces tracking number uniqueness per seller and isolates customer records per seller", async () => {
    // Seller B can reuse tracking "ISO-1" and the same customer phone without conflict
    const orderB = await ordersService.createOrder(userBId, {
      customerName: "Ayesha (Seller B)",
      phone: sharedPhone,
      address: "Street 9, F-10/2, Islamabad",
      product: "Handbag",
      quantity: 1,
      totalAmount: 1950,
      courierName: "Leopards Courier",
      trackingNumber: "ISO-1",
    });

    expect(orderB.trackingNumber).toBe("ISO-1");
    expect(orderB.userId).toBe(userBId);

    // Seller A cannot reuse "ISO-1" a second time
    await expect(
      ordersService.createOrder(userAId, {
        customerName: "Duplicate Tracking",
        phone: "923331112233",
        address: "Phase 6, Hayatabad, Peshawar",
        product: "T-Shirt",
        quantity: 1,
        totalAmount: 1500,
        trackingNumber: "ISO-1",
      })
    ).rejects.toBeInstanceOf(ConflictError);

    // Same phone number under A and B created two separate Customer records
    const customers = await prisma.customer.findMany({
      where: {
        phone: sharedPhone,
        userId: { in: [userAId, userBId] },
      },
    });
    expect(customers).toHaveLength(2);
    expect(new Set(customers.map((c) => c.userId))).toEqual(
      new Set([userAId, userBId])
    );
    expect(customers[0].id).not.toBe(customers[1].id);
  });
});
