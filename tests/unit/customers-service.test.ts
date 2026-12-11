import { beforeEach, describe, expect, it, vi } from "vitest";
import { listCustomersQuerySchema } from "@/modules/customers/schemas";
import { listCustomers } from "@/modules/customers/service";

vi.mock("@/modules/customers/repository", () => ({
  listCustomersWithOrders: vi.fn(),
  upsertCustomer: vi.fn(),
  upsertManyCustomers: vi.fn(),
}));

import * as repository from "@/modules/customers/repository";

const mockListWithOrders = vi.mocked(repository.listCustomersWithOrders);

describe("customers query schema", () => {
  it("applies defaults and trims search query", () => {
    expect(listCustomersQuerySchema.parse({})).toEqual({
      q: undefined,
      page: 1,
      pageSize: 20,
    });
    expect(
      listCustomersQuerySchema.parse({ q: "  Ali Raza  ", page: "2" })
    ).toEqual({
      q: "Ali Raza",
      page: 2,
      pageSize: 20,
    });
    expect(
      listCustomersQuerySchema.safeParse({ pageSize: 500 }).success
    ).toBe(false);
  });
});

describe("customers service listCustomers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aggregates order counts, COD totals, and repeat-return warnings scoped by userId", async () => {
    const newest = new Date("2026-12-11T10:00:00.000Z");
    const older = new Date("2026-12-09T10:00:00.000Z");

    mockListWithOrders.mockResolvedValueOnce({
      total: 2,
      items: [
        {
          id: "cust_1",
          name: "Ali Raza",
          phone: "923012345678",
          createdAt: older,
          orders: [
            { status: "DELIVERED", totalAmount: 1950, createdAt: newest },
            { status: "PAID", totalAmount: 2500, createdAt: older },
          ],
        },
        {
          id: "cust_2",
          name: "Usman Khan",
          phone: "923001112233",
          createdAt: older,
          orders: [
            { status: "RETURNED", totalAmount: 3000, createdAt: newest },
            { status: "RETURNED", totalAmount: 1500, createdAt: older },
          ],
        },
      ],
    });

    const res = await listCustomers("seller_1", { q: "Ali", page: 1 });

    expect(mockListWithOrders).toHaveBeenCalledWith("seller_1", {
      q: "Ali",
      page: 1,
      pageSize: 20,
    });

    expect(res.total).toBe(2);
    expect(res.totalPages).toBe(1);
    expect(res.items[0]).toMatchObject({
      id: "cust_1",
      totalOrders: 2,
      deliveredOrders: 2,
      returnedOrders: 0,
      totalCodPkr: 4450,
      lastOrderAt: newest.toISOString(),
      isRepeatReturn: false,
    });
    expect(res.items[1]).toMatchObject({
      id: "cust_2",
      totalOrders: 2,
      deliveredOrders: 0,
      returnedOrders: 2,
      totalCodPkr: 4500,
      isRepeatReturn: true,
    });
  });
});
