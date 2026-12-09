import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetOrderStats = vi.fn();
const mockGetOrdersPerDay = vi.fn();
const mockGetUnmatchedCount = vi.fn();

vi.mock("@/modules/orders", () => ({
  getOrderStats: (...args: unknown[]) => mockGetOrderStats(...args),
  getOrdersPerDay: (...args: unknown[]) => mockGetOrdersPerDay(...args),
}));

vi.mock("@/modules/reconciliation", () => ({
  getUnmatchedCount: (...args: unknown[]) => mockGetUnmatchedCount(...args),
}));

import { getDashboardStats, greetingFor } from "@/modules/dashboard/service";

describe("dashboard service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aggregates current and previous windows, combines DELIVERED+PAID, and returns plain JSON-serializable data", async () => {
    const now = new Date("2026-12-09T10:00:00Z");

    mockGetOrderStats
      .mockResolvedValueOnce({
        total: 10,
        byStatus: {
          PENDING: 1,
          SHIPPED: 2,
          DELIVERED: 3,
          PAID: 3,
          RETURNED: 1,
        },
        codAmount: 25000,
      })
      .mockResolvedValueOnce({
        total: 5,
        byStatus: {
          PENDING: 0,
          SHIPPED: 1,
          DELIVERED: 2,
          PAID: 1,
          RETURNED: 1,
        },
        codAmount: 12500,
      });

    mockGetOrdersPerDay.mockResolvedValueOnce([
      { day: "2026-12-03", orders: 2, returned: 0 },
      { day: "2026-12-04", orders: 0, returned: 0 },
      { day: "2026-12-05", orders: 3, returned: 1 },
      { day: "2026-12-06", orders: 0, returned: 0 },
      { day: "2026-12-07", orders: 1, returned: 0 },
      { day: "2026-12-08", orders: 2, returned: 0 },
      { day: "2026-12-09", orders: 2, returned: 0 },
    ]);

    mockGetUnmatchedCount.mockResolvedValueOnce(2).mockResolvedValueOnce(4);

    const result = await getDashboardStats("user-42", { range: "7d", now });

    // Current and previous windows passed accurately
    const expectedFrom = new Date("2026-12-02T19:00:00.000Z");
    const expectedTo = new Date("2026-12-09T19:00:00.000Z");
    const expectedPrevFrom = new Date("2026-11-25T19:00:00.000Z");
    const expectedPrevTo = expectedFrom;

    expect(mockGetOrderStats).toHaveBeenNthCalledWith(
      1,
      "user-42",
      expectedFrom,
      expectedTo
    );
    expect(mockGetOrderStats).toHaveBeenNthCalledWith(
      2,
      "user-42",
      expectedPrevFrom,
      expectedPrevTo
    );
    expect(mockGetOrdersPerDay).toHaveBeenCalledWith(
      "user-42",
      expectedFrom,
      7
    );
    expect(mockGetUnmatchedCount).toHaveBeenNthCalledWith(
      1,
      "user-42",
      expectedFrom,
      expectedTo
    );
    expect(mockGetUnmatchedCount).toHaveBeenNthCalledWith(
      2,
      "user-42",
      expectedPrevFrom,
      expectedPrevTo
    );

    // Delivered = DELIVERED (3) + PAID (3) = 6; previous = 2 + 1 = 3 -> +100%
    expect(result.cards.delivered).toEqual({
      value: 6,
      previous: 3,
      changePct: 100,
    });
    expect(result.cards.totalOrders).toEqual({
      value: 10,
      previous: 5,
      changePct: 100,
    });
    expect(result.cards.returned).toEqual({
      value: 1,
      previous: 1,
      changePct: 0,
    });
    expect(result.cards.codAmount).toEqual({
      value: 25000,
      previous: 12500,
      changePct: 100,
    });
    expect(result.cards.unmatched).toEqual({
      value: 2,
      previous: 4,
      changePct: -50,
    });

    // Fixed order: PENDING, SHIPPED, DELIVERED, PAID, RETURNED
    expect(result.statusBreakdown).toEqual([
      { status: "PENDING", count: 1 },
      { status: "SHIPPED", count: 2 },
      { status: "DELIVERED", count: 3 },
      { status: "PAID", count: 3 },
      { status: "RETURNED", count: 1 },
    ]);

    // Plain serializable data (no Date instances)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  });

  it("returns the right Pakistan-time greeting for hours 4, 5, 11, 12, 16, 17, 21, 22", () => {
    // PKT is UTC+5
    expect(greetingFor(new Date("2026-12-08T23:00:00Z"))).toBe("Hello"); // 04:00 PKT
    expect(greetingFor(new Date("2026-12-09T00:00:00Z"))).toBe("Good morning"); // 05:00 PKT
    expect(greetingFor(new Date("2026-12-09T06:00:00Z"))).toBe("Good morning"); // 11:00 PKT
    expect(greetingFor(new Date("2026-12-09T07:00:00Z"))).toBe("Good afternoon"); // 12:00 PKT
    expect(greetingFor(new Date("2026-12-09T11:00:00Z"))).toBe("Good afternoon"); // 16:00 PKT
    expect(greetingFor(new Date("2026-12-09T12:00:00Z"))).toBe("Good evening"); // 17:00 PKT
    expect(greetingFor(new Date("2026-12-09T16:00:00Z"))).toBe("Good evening"); // 21:00 PKT
    expect(greetingFor(new Date("2026-12-09T17:00:00Z"))).toBe("Hello"); // 22:00 PKT
  });
});
