import { describe, expect, it } from "vitest";
import { parseOrdersCsv, SAMPLE_CSV } from "@/modules/orders/csv-import";
import { ValidationError } from "@/shared/lib/errors";

describe("parseOrdersCsv", () => {
  it("parses SAMPLE_CSV with zero errors", () => {
    const result = parseOrdersCsv(SAMPLE_CSV);

    expect(result.errors).toEqual([]);
    expect(result.validRows).toHaveLength(3);
    expect(result.validRows[0]).toMatchObject({
      rowNumber: 2,
      data: {
        customerName: "Ayesha Khan",
        phone: "923012345678",
        product: "Unstitched Lawn Suit",
        quantity: 1,
        totalAmount: 2800,
        courierName: "TCS Express",
        trackingNumber: "TCS-8841201",
      },
    });
  });

  it("supports case-insensitive header aliases ignoring spaces, underscores, and hyphens", () => {
    const csv = [
      "Customer,Mobile,Address,Item,Qty,COD_Amount,Courier-Name,CN Number",
      '"Sara Malik","0312 3456789","Street 9, F-10/2, Islamabad","Handbag",2,1950,"PostEx","pex 442 9104"',
    ].join("\n");

    const result = parseOrdersCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.validRows).toHaveLength(1);
    expect(result.validRows[0].data).toEqual({
      customerName: "Sara Malik",
      phone: "923123456789",
      address: "Street 9, F-10/2, Islamabad",
      product: "Handbag",
      quantity: 2,
      totalAmount: 1950,
      courierName: "PostEx",
      trackingNumber: "PEX4429104",
    });
  });

  it("handles a leading UTF-8 BOM cleanly", () => {
    const csv = `\uFEFF${SAMPLE_CSV}`;
    const result = parseOrdersCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.validRows).toHaveLength(3);
  });

  it("throws ValidationError when a required header is missing", () => {
    const csv = [
      "Customer Name,Phone,Address,Product,Quantity",
      '"Ali Raza","03001234567","Phase 6, Hayatabad, Peshawar","T-Shirt",1',
    ].join("\n");

    expect(() => parseOrdersCsv(csv)).toThrow(ValidationError);
    expect(() => parseOrdersCsv(csv)).toThrow(/Total Amount/);
  });

  it("throws ValidationError when CSV is empty", () => {
    expect(() => parseOrdersCsv("Customer Name,Phone,Address,Product,Quantity,Total Amount\n")).toThrow(
      new ValidationError("CSV is empty.")
    );
  });

  it("throws ValidationError when CSV has more than 2000 rows", () => {
    const header =
      "Customer Name,Phone,Address,Product,Quantity,Total Amount";
    const row = '"Ali Raza","03001234567","Phase 6, Hayatabad, Peshawar","T-Shirt",1,1500';
    const csv = [header, ...Array.from({ length: 2001 }, () => row)].join("\n");

    expect(() => parseOrdersCsv(csv)).toThrow(
      new ValidationError("CSV has more than 2000 rows.")
    );
  });

  it("reports row errors for a bad amount and a bad phone while keeping valid rows", () => {
    const csv = [
      "Customer Name,Phone,Address,Product,Quantity,Total Amount",
      '"Ayesha Khan","03012345678","Model Town, Lahore","Lawn Suit",1,2800',
      '"Bad Amount","03012345679","Model Town, Lahore","Lawn Suit",1,0',
      '"Bad Phone","12345","Model Town, Lahore","Lawn Suit",1,1500',
    ].join("\n");

    const result = parseOrdersCsv(csv);

    expect(result.validRows).toHaveLength(1);
    expect(result.validRows[0].rowNumber).toBe(2);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0].rowNumber).toBe(3);
    expect(result.errors[0].reason).toContain(
      "Amount must be a whole number of PKR greater than 0"
    );
    expect(result.errors[1].rowNumber).toBe(4);
    expect(result.errors[1].reason).toContain(
      "Enter a valid Pakistani phone number"
    );
  });

  it("keeps the first tracking occurrence valid and rejects duplicates inside the file", () => {
    const csv = [
      "Customer Name,Phone,Address,Product,Quantity,Total Amount,Tracking Number",
      '"Ayesha Khan","03012345678","Model Town, Lahore","Lawn Suit",1,2800,"TCS-1001"',
      '"Usman Ali","03219876543","Clifton, Karachi","Sneakers",1,4200,"tcs-1001 "',
    ].join("\n");

    const result = parseOrdersCsv(csv);

    expect(result.validRows).toHaveLength(1);
    expect(result.validRows[0].rowNumber).toBe(2);
    expect(result.errors).toEqual([
      {
        rowNumber: 3,
        reason: "Duplicate tracking number in this file",
      },
    ]);
  });
});
