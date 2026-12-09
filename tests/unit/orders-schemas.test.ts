import { describe, expect, it } from "vitest";
import {
  createOrderSchema,
  listOrdersQuerySchema,
} from "@/modules/orders/schemas";

const VALID_BASE = {
  customerName: "Ayesha Khan",
  phone: "0300-1234567",
  address: "House 14, Block C, Model Town, Lahore",
  product: "Lawn Suit",
  quantity: 1,
  totalAmount: 2800,
};

describe("createOrderSchema", () => {
  it("normalizes phone and tracking number", () => {
    const result = createOrderSchema.safeParse({
      ...VALID_BASE,
      phone: "0300-1234567",
      trackingNumber: " tcs 123 ",
      courierName: " TCS Express ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("923001234567");
      expect(result.data.trackingNumber).toBe("TCS123");
      expect(result.data.courierName).toBe("TCS Express");
    }
  });

  it("rejects an invalid phone number", () => {
    const result = createOrderSchema.safeParse({
      ...VALID_BASE,
      phone: "12345",
    });

    expect(result.success).toBe(false);
  });

  it("rejects amount 0, decimal amount 12.5, and quantity 0", () => {
    expect(
      createOrderSchema.safeParse({ ...VALID_BASE, totalAmount: 0 }).success
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ ...VALID_BASE, totalAmount: 12.5 }).success
    ).toBe(false);
    expect(
      createOrderSchema.safeParse({ ...VALID_BASE, quantity: 0 }).success
    ).toBe(false);
  });

  it("converts empty courier and tracking strings to undefined", () => {
    const result = createOrderSchema.safeParse({
      ...VALID_BASE,
      courierName: "   ",
      trackingNumber: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.courierName).toBeUndefined();
      expect(result.data.trackingNumber).toBeUndefined();
    }
  });
});

describe("listOrdersQuerySchema", () => {
  it("defaults page to 1 and pageSize to 20", () => {
    const result = listOrdersQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
    }
  });

  it("enforces the pageSize cap of 100", () => {
    expect(
      listOrdersQuerySchema.safeParse({ pageSize: 100 }).success
    ).toBe(true);
    expect(
      listOrdersQuerySchema.safeParse({ pageSize: 101 }).success
    ).toBe(false);
  });

  it("accepts status as a single value, comma-separated string, or array", () => {
    const single = listOrdersQuerySchema.safeParse({ status: "DELIVERED" });
    expect(single.success).toBe(true);
    if (single.success) {
      expect(single.data.status).toEqual(["DELIVERED"]);
    }

    const csv = listOrdersQuerySchema.safeParse({
      status: "PENDING, SHIPPED",
    });
    expect(csv.success).toBe(true);
    if (csv.success) {
      expect(csv.data.status).toEqual(["PENDING", "SHIPPED"]);
    }

    const arr = listOrdersQuerySchema.safeParse({
      status: ["RETURNED", "PAID"],
    });
    expect(arr.success).toBe(true);
    if (arr.success) {
      expect(arr.data.status).toEqual(["RETURNED", "PAID"]);
    }
  });
});
