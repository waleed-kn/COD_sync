import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseSettlementCsv } from "@/modules/reconciliation/csv-parser";
import { classifyRows } from "@/modules/reconciliation/matcher";
import { summarize } from "@/modules/reconciliation/summary";
import type { OrderRef } from "@/modules/reconciliation/types";
import { DEMO_ORDERS } from "../fixtures/demo-orders";

function buildDemoOrdersMap(): Map<string, OrderRef> {
  const map = new Map<string, OrderRef>();
  DEMO_ORDERS.forEach((order, index) => {
    map.set(order.trackingNumber, {
      id: `demo-order-${index + 1}`,
      orderNo: 1001 + index,
      trackingNumber: order.trackingNumber,
      totalAmount: order.totalAmount,
      status: order.status,
      customerName: order.customerName,
    });
  });
  return map;
}

describe("public/sample-settlement.csv reconciliation fixture", () => {
  const csvPath = path.resolve(process.cwd(), "public/sample-settlement.csv");
  const csvText = readFileSync(csvPath, "utf8");
  const ordersByTracking = buildDemoOrdersMap();

  it("produces exact expected counts when mapped to CN Number and COD Amount", () => {
    const parsed = parseSettlementCsv(csvText, {
      tracking: "CN Number",
      amount: "COD Amount",
    });

    expect(parsed.totalRows).toBe(20);
    expect(parsed.skipped).toHaveLength(1);
    expect(parsed.rows).toHaveLength(19);

    const classified = classifyRows(parsed.rows, ordersByTracking);
    const summary = summarize(classified);

    expect(summary.counts).toEqual({
      MATCHED: 11,
      AMOUNT_MISMATCH: 3,
      UNMATCHED: 3,
      DUPLICATE: 2,
    });
  });

  it("drops MATCHED to 0 when the wrong amount column (Net Payable) is mapped", () => {
    const parsed = parseSettlementCsv(csvText, {
      tracking: "CN Number",
      amount: "Net Payable",
    });

    expect(parsed.totalRows).toBe(20);
    expect(parsed.skipped).toHaveLength(1);

    const classified = classifyRows(parsed.rows, ordersByTracking);
    const summary = summarize(classified);

    expect(summary.counts.MATCHED).toBe(0);
    expect(summary.counts.AMOUNT_MISMATCH).toBe(14);
    expect(summary.counts.UNMATCHED).toBe(3);
    expect(summary.counts.DUPLICATE).toBe(2);
  });
});
