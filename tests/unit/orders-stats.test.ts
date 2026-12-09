import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockStatusAggregates = vi.fn();
const mockOrdersPerDay = vi.fn();

vi.mock("@/modules/orders/repository", () => ({
  statusAggregates: (...args: unknown[]) => mockStatusAggregates(...args),
  ordersPerDay: (...args: unknown[]) => mockOrdersPerDay(...args),
}));

import { getOrdersPerDay, getOrderStats } from "@/modules/orders/service";

describe("orders stats service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns zeroed statuses and codAmount 0 when repository returns empty data", async () => {
    mockStatusAggregates.mockResolvedValueOnce([]);

    const from = new Date("2026-12-01T19:00:00Z");
    const to = new Date("2026-12-08T19:00:00Z");
    const stats = await getOrderStats("user-1", from, to);

    expect(mockStatusAggregates).toHaveBeenCalledWith("user-1", from, to);
    expect(stats).toEqual({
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

  it("fills missing statuses with zero and totals counts and codAmount", async () => {
    mockStatusAggregates.mockResolvedValueOnce([
      { status: "DELIVERED", count: 4, totalAmount: 9500 },
      { status: "RETURNED", count: 1, totalAmount: 2000 },
    ]);

    const from = new Date("2026-12-01T19:00:00Z");
    const to = new Date("2026-12-08T19:00:00Z");
    const stats = await getOrderStats("user-1", from, to);

    expect(stats).toEqual({
      total: 5,
      byStatus: {
        PENDING: 0,
        SHIPPED: 0,
        DELIVERED: 4,
        RETURNED: 1,
        PAID: 0,
      },
      codAmount: 11500,
    });
  });

  it("returns exactly N zero-filled entries in order and keeps repository counts", async () => {
    mockOrdersPerDay.mockResolvedValueOnce([
      { day: "2026-12-07", orders: 3, returned: 1 },
      { day: "2026-12-09", orders: 5, returned: 0 },
    ]);

    const from = new Date("2026-12-05T19:00:00Z"); // 2026-12-06 00:00 PKT
    const series = await getOrdersPerDay("user-1", from, 5);

    expect(mockOrdersPerDay).toHaveBeenCalledWith(
      "user-1",
      from,
      new Date("2026-12-10T19:00:00Z")
    );
    expect(series).toHaveLength(5);
    expect(series).toEqual([
      { day: "2026-12-06", orders: 0, returned: 0 },
      { day: "2026-12-07", orders: 3, returned: 1 },
      { day: "2026-12-08", orders: 0, returned: 0 },
      { day: "2026-12-09", orders: 5, returned: 0 },
      { day: "2026-12-10", orders: 0, returned: 0 },
    ]);
  });
});
