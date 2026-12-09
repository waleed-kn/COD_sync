import {
  findOrdersByTracking,
  getOrderSummaries,
  markOrdersPaid,
} from "@/modules/orders";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import { parseSettlementCsv } from "./csv-parser";
import { classifyRows } from "./matcher";
import {
  countRowsByStatusInRange,
  createSettlementWithRows,
  findSettlement,
  listMatchedRows,
  listRows,
  listSettlements as repoListSettlements,
  statusAggregates,
  type SettlementHeader,
  type SettlementListItem,
} from "./repository";
import { summarize, type ReconciliationTotalsSummary } from "./summary";
import type {
  ColumnMapping,
  OrderRef,
  RowStatus,
  SkippedRow,
} from "./types";

export interface ProcessSettlementInput {
  fileName: string;
  csvText: string;
  mapping: ColumnMapping;
}

export interface ProcessSettlementResult {
  settlementId: string;
  summary: ReconciliationTotalsSummary;
  skipped: SkippedRow[];
  totalRows: number;
}

export interface EnrichedSettlementRow {
  id: string;
  trackingNumber: string;
  amount: number;
  expectedAmount: number | null;
  status: RowStatus;
  orderId: string | null;
  order: {
    id: string;
    orderNo: number;
    status: string;
    customerName: string;
  } | null;
}

export interface SettlementResultData {
  settlement: SettlementHeader;
  counts: Record<RowStatus, number>;
  totals: Record<RowStatus, number>;
  rows: EnrichedSettlementRow[];
  total: number;
  page: number;
  pageCount: number;
}

export interface PaidPreviewResult {
  eligible: number;
  alreadyPaid: number;
  returned: number;
  missing: number;
}

export interface ApplyPaidResult {
  updated: number;
  alreadyPaid: number;
  returned: number;
  missing: number;
}

export async function processSettlement(
  userId: string,
  input: ProcessSettlementInput
): Promise<ProcessSettlementResult> {
  const fileName = input.fileName.trim() || "settlement.csv";
  const parsed = parseSettlementCsv(input.csvText, input.mapping);

  if (parsed.rows.length === 0) {
    throw new ValidationError(
      "No valid rows found. Check that you chose the right columns."
    );
  }

  const uniqueTrackings = Array.from(
    new Set(parsed.rows.map((row) => row.tracking))
  );

  const matchedOrders = await findOrdersByTracking(userId, uniqueTrackings);

  const ordersByTracking = new Map<string, OrderRef>();
  for (const order of matchedOrders) {
    if (!order.trackingNumber) continue;
    ordersByTracking.set(order.trackingNumber, {
      id: order.id,
      orderNo: order.orderNo,
      trackingNumber: order.trackingNumber,
      totalAmount: order.totalAmount,
      status: order.status,
      customerName: order.customer.name,
    });
  }

  const classified = classifyRows(parsed.rows, ordersByTracking);
  const settlementId = await createSettlementWithRows(
    userId,
    fileName,
    classified
  );

  return {
    settlementId,
    summary: summarize(classified),
    skipped: parsed.skipped,
    totalRows: parsed.totalRows,
  };
}

export async function getSettlementResult(
  userId: string,
  settlementId: string,
  options: {
    status?: RowStatus;
    page?: number;
    pageSize?: number;
  } = {}
): Promise<SettlementResultData> {
  const settlement = await findSettlement(userId, settlementId);
  if (!settlement) {
    throw new NotFoundError("Settlement not found.");
  }

  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options.pageSize ?? 50)));

  const [aggregates, pageData] = await Promise.all([
    statusAggregates(userId, settlementId),
    listRows(userId, settlementId, {
      status: options.status,
      page,
      pageSize,
    }),
  ]);

  const orderIds = Array.from(
    new Set(
      pageData.items
        .map((row) => row.orderId)
        .filter((id): id is string => Boolean(id))
    )
  );

  const summaries =
    orderIds.length > 0 ? await getOrderSummaries(userId, orderIds) : [];
  const summaryById = new Map(summaries.map((s) => [s.id, s]));

  const rows: EnrichedSettlementRow[] = pageData.items.map((row) => {
    const orderSummary = row.orderId ? summaryById.get(row.orderId) : undefined;
    return {
      ...row,
      order: orderSummary
        ? {
            id: orderSummary.id,
            orderNo: orderSummary.orderNo,
            status: orderSummary.status,
            customerName: orderSummary.customerName,
          }
        : null,
    };
  });

  const pageCount = Math.max(1, Math.ceil(pageData.total / pageSize));

  return {
    settlement,
    counts: aggregates.counts,
    totals: aggregates.totals,
    rows,
    total: pageData.total,
    page,
    pageCount,
  };
}

async function inspectMatchedOrders(
  userId: string,
  settlementId: string
): Promise<{
  eligibleIds: string[];
  alreadyPaid: number;
  returned: number;
  missing: number;
}> {
  const settlement = await findSettlement(userId, settlementId);
  if (!settlement) {
    throw new NotFoundError("Settlement not found.");
  }

  const matchedRows = await listMatchedRows(userId, settlementId);
  const uniqueOrderIds = Array.from(
    new Set(
      matchedRows
        .map((r) => r.orderId)
        .filter((id): id is string => Boolean(id))
    )
  );

  const summaries =
    uniqueOrderIds.length > 0
      ? await getOrderSummaries(userId, uniqueOrderIds)
      : [];
  const summaryById = new Map(summaries.map((s) => [s.id, s]));

  const eligibleIds: string[] = [];
  let alreadyPaid = 0;
  let returned = 0;
  let missing = 0;

  for (const orderId of uniqueOrderIds) {
    const order = summaryById.get(orderId);
    if (!order) {
      missing += 1;
    } else if (order.status === "PAID") {
      alreadyPaid += 1;
    } else if (order.status === "RETURNED") {
      returned += 1;
    } else {
      eligibleIds.push(order.id);
    }
  }

  return { eligibleIds, alreadyPaid, returned, missing };
}

export async function previewPaid(
  userId: string,
  settlementId: string
): Promise<PaidPreviewResult> {
  const { eligibleIds, alreadyPaid, returned, missing } =
    await inspectMatchedOrders(userId, settlementId);

  return {
    eligible: eligibleIds.length,
    alreadyPaid,
    returned,
    missing,
  };
}

export async function applyPaid(
  userId: string,
  settlementId: string
): Promise<ApplyPaidResult> {
  const { eligibleIds, alreadyPaid, returned, missing } =
    await inspectMatchedOrders(userId, settlementId);

  const updated =
    eligibleIds.length > 0 ? await markOrdersPaid(userId, eligibleIds) : 0;

  return {
    updated,
    alreadyPaid,
    returned,
    missing,
  };
}

export async function listSettlements(
  userId: string,
  limit = 20
): Promise<SettlementListItem[]> {
  return repoListSettlements(userId, limit);
}

export async function getUnmatchedCount(
  userId: string,
  from: Date,
  to: Date
): Promise<number> {
  return countRowsByStatusInRange(userId, "UNMATCHED", from, to);
}
