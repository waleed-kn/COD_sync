import type { Prisma } from "@prisma/client";
import { prisma } from "@/shared/db/prisma";
import type { ClassifiedRow, RowStatus } from "./types";

export interface SettlementHeader {
  id: string;
  fileName: string;
  uploadedAt: Date;
}

export interface SettlementListItem extends SettlementHeader {
  totalRows: number;
  counts: Record<RowStatus, number>;
  totals: Record<RowStatus, number>;
}

export interface SettlementRowRecord {
  id: string;
  trackingNumber: string;
  amount: number;
  expectedAmount: number | null;
  status: RowStatus;
  orderId: string | null;
}

export interface MatchedRowRef {
  id: string;
  orderId: string | null;
  amount: number;
}

function emptyStatusRecord(): Record<RowStatus, number> {
  return {
    MATCHED: 0,
    UNMATCHED: 0,
    AMOUNT_MISMATCH: 0,
    DUPLICATE: 0,
  };
}

export async function createSettlementWithRows(
  userId: string,
  fileName: string,
  rows: ClassifiedRow[]
): Promise<string> {
  if (rows.length === 0) {
    const created = await prisma.settlement.create({
      data: { userId, fileName },
      select: { id: true },
    });
    return created.id;
  }

  const created = await prisma.settlement.create({
    data: {
      userId,
      fileName,
      rows: {
        createMany: {
          data: rows.map((r) => ({
            userId,
            trackingNumber: r.tracking,
            amount: r.amount,
            expectedAmount: r.expectedAmount,
            status: r.status,
            orderId: r.orderId,
          })),
        },
      },
    },
    select: { id: true },
  });

  return created.id;
}

export async function findSettlement(
  userId: string,
  id: string
): Promise<SettlementHeader | null> {
  return prisma.settlement.findFirst({
    where: { id, userId },
    select: {
      id: true,
      fileName: true,
      uploadedAt: true,
    },
  });
}

export async function listSettlements(
  userId: string,
  limit = 20
): Promise<SettlementListItem[]> {
  const settlements = await prisma.settlement.findMany({
    where: { userId },
    orderBy: [{ uploadedAt: "desc" }, { id: "desc" }],
    take: limit,
    select: {
      id: true,
      fileName: true,
      uploadedAt: true,
    },
  });

  if (settlements.length === 0) {
    return [];
  }

  const settlementIds = settlements.map((s) => s.id);
  const grouped = await prisma.settlementRow.groupBy({
    by: ["settlementId", "status"],
    where: {
      userId,
      settlementId: { in: settlementIds },
    },
    _count: { _all: true },
    _sum: { amount: true },
  });

  const bySettlement = new Map<
    string,
    { counts: Record<RowStatus, number>; totals: Record<RowStatus, number>; totalRows: number }
  >();

  for (const s of settlements) {
    bySettlement.set(s.id, {
      counts: emptyStatusRecord(),
      totals: emptyStatusRecord(),
      totalRows: 0,
    });
  }

  for (const row of grouped) {
    const entry = bySettlement.get(row.settlementId);
    if (!entry) continue;
    const status = row.status as RowStatus;
    const count =
      typeof row._count === "object" && row._count ? (row._count._all ?? 0) : 0;
    const sum = row._sum?.amount ?? 0;
    entry.counts[status] = count;
    entry.totals[status] = sum;
    entry.totalRows += count;
  }

  return settlements.map((s) => {
    const agg = bySettlement.get(s.id)!;
    return {
      ...s,
      totalRows: agg.totalRows,
      counts: agg.counts,
      totals: agg.totals,
    };
  });
}

export async function statusAggregates(
  userId: string,
  settlementId: string
): Promise<{
  counts: Record<RowStatus, number>;
  totals: Record<RowStatus, number>;
}> {
  const grouped = await prisma.settlementRow.groupBy({
    by: ["status"],
    where: {
      userId,
      settlementId,
    },
    _count: { _all: true },
    _sum: { amount: true },
  });

  const counts = emptyStatusRecord();
  const totals = emptyStatusRecord();

  for (const row of grouped) {
    const status = row.status as RowStatus;
    counts[status] =
      typeof row._count === "object" && row._count ? (row._count._all ?? 0) : 0;
    totals[status] = row._sum?.amount ?? 0;
  }

  return { counts, totals };
}

export async function listRows(
  userId: string,
  settlementId: string,
  options: {
    status?: RowStatus;
    page: number;
    pageSize: number;
  }
): Promise<{ items: SettlementRowRecord[]; total: number }> {
  const where: Prisma.SettlementRowWhereInput = {
    userId,
    settlementId,
    ...(options.status ? { status: options.status } : {}),
  };

  const skip = (options.page - 1) * options.pageSize;
  const take = options.pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.settlementRow.findMany({
      where,
      orderBy: { id: "asc" },
      skip,
      take,
      select: {
        id: true,
        trackingNumber: true,
        amount: true,
        expectedAmount: true,
        status: true,
        orderId: true,
      },
    }),
    prisma.settlementRow.count({ where }),
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      status: item.status as RowStatus,
    })),
    total,
  };
}

export async function listMatchedRows(
  userId: string,
  settlementId: string
): Promise<MatchedRowRef[]> {
  return prisma.settlementRow.findMany({
    where: {
      userId,
      settlementId,
      status: "MATCHED",
      orderId: { not: null },
    },
    select: {
      id: true,
      orderId: true,
      amount: true,
    },
  });
}

export async function countRowsByStatusInRange(
  userId: string,
  status: RowStatus,
  from: Date,
  to: Date
): Promise<number> {
  return prisma.settlementRow.count({
    where: {
      userId,
      status,
      settlement: {
        userId,
        uploadedAt: {
          gte: from,
          lt: to,
        },
      },
    },
  });
}
