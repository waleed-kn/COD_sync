import type { ClassifiedRow, OrderRef, ParsedRow } from "./types";

export function classifyRows(
  rows: readonly ParsedRow[],
  ordersByTracking: ReadonlyMap<string, OrderRef>
): ClassifiedRow[] {
  const seen = new Set<string>();

  return rows.map((row) => {
    if (seen.has(row.tracking)) {
      return {
        rowNumber: row.rowNumber,
        tracking: row.tracking,
        amount: row.amount,
        status: "DUPLICATE",
        orderId: null,
        expectedAmount: null,
      };
    }

    seen.add(row.tracking);

    const order = ordersByTracking.get(row.tracking);
    if (!order) {
      return {
        rowNumber: row.rowNumber,
        tracking: row.tracking,
        amount: row.amount,
        status: "UNMATCHED",
        orderId: null,
        expectedAmount: null,
      };
    }

    if (row.amount === order.totalAmount) {
      return {
        rowNumber: row.rowNumber,
        tracking: row.tracking,
        amount: row.amount,
        status: "MATCHED",
        orderId: order.id,
        expectedAmount: order.totalAmount,
      };
    }

    return {
      rowNumber: row.rowNumber,
      tracking: row.tracking,
      amount: row.amount,
      status: "AMOUNT_MISMATCH",
      orderId: order.id,
      expectedAmount: order.totalAmount,
    };
  });
}
