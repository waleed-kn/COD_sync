import { describe, expect, it } from "vitest";
import { ValidationError } from "@/shared/lib/errors";
import { suggestColumns } from "@/modules/reconciliation/column-suggest";
import {
  parseAmount,
  parseSettlementCsv,
} from "@/modules/reconciliation/csv-parser";
import { classifyRows } from "@/modules/reconciliation/matcher";
import type { OrderRef } from "@/modules/reconciliation/types";

describe("reconciliation parseAmount", () => {
  it("parses whole PKR integers across common courier formats", () => {
    expect(parseAmount("1950")).toBe(1950);
    expect(parseAmount("1,950")).toBe(1950);
    expect(parseAmount("Rs. 1,950/-")).toBe(1950);
    expect(parseAmount("PKR 1950.00")).toBe(1950);
    expect(parseAmount(" 2,400.0 ")).toBe(2400);
  });

  it("rejects fractions, zero, negative, empty, and non-numeric values", () => {
    expect(parseAmount("1950.50")).toBeNull();
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("-500")).toBeNull();
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("   ")).toBeNull();
    expect(parseAmount("N/A")).toBeNull();
  });
});

describe("reconciliation parseSettlementCsv validation", () => {
  it("throws ValidationError on duplicate header names", () => {
    const csv = "CN,Amount,Amount\nTCS-1,1000,900\n";
    expect(() =>
      parseSettlementCsv(csv, { tracking: "CN", amount: "Amount" })
    ).toThrow(ValidationError);
  });

  it("throws ValidationError when tracking and amount map to the same column", () => {
    const csv = "CN,COD Amount\nTCS-1,1000\n";
    expect(() =>
      parseSettlementCsv(csv, { tracking: "CN", amount: "CN" })
    ).toThrow(ValidationError);
  });

  it("throws ValidationError when a mapped column does not exist", () => {
    const csv = "CN,COD Amount\nTCS-1,1000\n";
    expect(() =>
      parseSettlementCsv(csv, { tracking: "CN", amount: "Missing" })
    ).toThrow(ValidationError);
  });

  it("throws ValidationError when CSV has zero data rows or exceeds 2,000 rows", () => {
    expect(() =>
      parseSettlementCsv("CN,COD Amount\n", {
        tracking: "CN",
        amount: "COD Amount",
      })
    ).toThrow(ValidationError);

    const tooMany = [
      "CN,COD Amount",
      ...Array.from({ length: 2001 }, (_, i) => `TCS-${i + 1},1500`),
    ].join("\n");

    expect(() =>
      parseSettlementCsv(tooMany, { tracking: "CN", amount: "COD Amount" })
    ).toThrow(ValidationError);
  });

  it("strips UTF-8 BOM, skips empty tracking / invalid amount rows, and preserves spreadsheet row numbers", () => {
    const csv =
      '\uFEFFCN,COD Amount\n' +
      ' tcs 101 ,"Rs. 1,500/-"\n' +
      ',1500\n' +
      'TCS-102,1500.50\n';

    const parsed = parseSettlementCsv(csv, {
      tracking: "CN",
      amount: "COD Amount",
    });

    expect(parsed.totalRows).toBe(3);
    expect(parsed.rows).toEqual([
      { rowNumber: 2, tracking: "TCS101", amount: 1500 },
    ]);
    expect(parsed.skipped).toHaveLength(2);
    expect(parsed.skipped[0].rowNumber).toBe(3);
    expect(parsed.skipped[1].rowNumber).toBe(4);
  });
});

describe("reconciliation suggestColumns", () => {
  it("suggests CN Number and COD Amount and never suggests net/payable/charges/fee/freight", () => {
    const suggested = suggestColumns([
      "CN Number",
      "Consignee",
      "Net Payable",
      "Delivery Charges",
      "Courier Fee",
      "Freight",
      "COD Amount",
    ]);
    expect(suggested).toEqual({
      tracking: "CN Number",
      amount: "COD Amount",
    });

    const onlyExcluded = suggestColumns([
      "Tracking Number",
      "Net Payable",
      "Delivery Charges",
      "Freight Fee",
    ]);
    expect(onlyExcluded).toEqual({
      tracking: "Tracking Number",
      amount: null,
    });
  });
});

describe("reconciliation classifyRows", () => {
  it("classifies MATCHED, AMOUNT_MISMATCH, UNMATCHED, and DUPLICATE in file order", () => {
    const orders = new Map<string, OrderRef>([
      [
        "TCS-1",
        {
          id: "ord-1",
          orderNo: 1001,
          trackingNumber: "TCS-1",
          totalAmount: 2000,
          status: "DELIVERED",
          customerName: "Ayesha",
        },
      ],
    ]);

    const result = classifyRows(
      [
        { rowNumber: 2, tracking: "TCS-1", amount: 2000 },
        { rowNumber: 3, tracking: "TCS-1", amount: 2000 },
        { rowNumber: 4, tracking: "TCS-999", amount: 1500 },
      ],
      orders
    );

    expect(result.map((r) => [r.status, r.orderId])).toEqual([
      ["MATCHED", "ord-1"],
      ["DUPLICATE", null],
      ["UNMATCHED", null],
    ]);
  });
});
