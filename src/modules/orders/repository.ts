import { Prisma, type OrderStatus } from "@prisma/client";
import { prisma } from "@/shared/db/prisma";
import { normalizeTracking } from "@/shared/lib/tracking";
import type { ListOrdersQuery } from "./schemas";

const CHUNK_SIZE = 500;

export interface OrderCustomerSummary {
  id: string;
  name: string;
  phone: string;
}

export interface OrderWithCustomer {
  id: string;
  orderNo: number;
  userId: string;
  customerId: string;
  product: string;
  quantity: number;
  totalAmount: number;
  address: string;
  courierName: string | null;
  trackingNumber: string | null;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  customer: OrderCustomerSummary;
}

export interface OrderWriteData {
  product: string;
  quantity: number;
  totalAmount: number;
  address: string;
  courierName?: string;
  trackingNumber?: string;
}

export interface CreateManyOrderRow extends OrderWriteData {
  customerId: string;
  status?: OrderStatus;
}

export interface TrackingOrderMatch {
  id: string;
  orderNo: number;
  trackingNumber: string | null;
  totalAmount: number;
  status: OrderStatus;
  customer: {
    name: string;
  };
}

export interface OrderSummary {
  id: string;
  orderNo: number;
  status: OrderStatus;
  totalAmount: number;
  trackingNumber: string | null;
  customerName: string;
}

const ORDER_WITH_CUSTOMER_INCLUDE = {
  customer: {
    select: {
      id: true,
      name: true,
      phone: true,
    },
  },
} satisfies Prisma.OrderInclude;

function parseOrderNo(q: string): number | null {
  const match = q.trim().match(/^#?(?:ord-?)?(\d+)$/i);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  if (!Number.isSafeInteger(num) || num <= 0 || num > 2147483647) {
    return null;
  }
  return num;
}

export async function createOrder(
  userId: string,
  customerId: string,
  data: OrderWriteData
): Promise<OrderWithCustomer> {
  return prisma.order.create({
    data: {
      userId,
      customerId,
      product: data.product,
      quantity: data.quantity,
      totalAmount: data.totalAmount,
      address: data.address,
      courierName: data.courierName ?? null,
      trackingNumber: data.trackingNumber ?? null,
    },
    include: ORDER_WITH_CUSTOMER_INCLUDE,
  });
}

export async function findOrderById(
  userId: string,
  id: string
): Promise<OrderWithCustomer | null> {
  return prisma.order.findFirst({
    where: { id, userId },
    include: ORDER_WITH_CUSTOMER_INCLUDE,
  });
}

export async function listOrders(
  userId: string,
  query: ListOrdersQuery
): Promise<{ items: OrderWithCustomer[]; total: number }> {
  const where: Prisma.OrderWhereInput = { userId };

  if (query.status && query.status.length > 0) {
    where.status = { in: query.status };
  }

  if (query.courier) {
    where.courierName = { equals: query.courier, mode: "insensitive" };
  }

  if (query.q) {
    const q = query.q.trim();
    const digits = q.replace(/\D/g, "");
    const normalizedTrack = normalizeTracking(q);
    const parsedNo = parseOrderNo(q);

    const orConditions: Prisma.OrderWhereInput[] = [
      { customer: { name: { contains: q, mode: "insensitive" } } },
      { product: { contains: q, mode: "insensitive" } },
    ];

    if (digits.length > 0) {
      orConditions.push({
        customer: { phone: { contains: digits } },
      });
    }

    if (normalizedTrack) {
      orConditions.push({
        trackingNumber: { contains: normalizedTrack },
      });
    }

    if (parsedNo !== null) {
      orConditions.push({ orderNo: parsedNo });
    }

    where.OR = orConditions;
  }

  const skip = (query.page - 1) * query.pageSize;
  const take = query.pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: ORDER_WITH_CUSTOMER_INCLUDE,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, total };
}

export async function updateOrder(
  userId: string,
  id: string,
  customerId: string,
  data: OrderWriteData
): Promise<OrderWithCustomer | null> {
  const updated = await prisma.order.updateMany({
    where: { id, userId },
    data: {
      customerId,
      product: data.product,
      quantity: data.quantity,
      totalAmount: data.totalAmount,
      address: data.address,
      courierName: data.courierName ?? null,
      trackingNumber: data.trackingNumber ?? null,
    },
  });

  if (updated.count === 0) {
    return null;
  }

  return findOrderById(userId, id);
}

export async function deleteOrder(userId: string, id: string): Promise<number> {
  const deleted = await prisma.order.deleteMany({
    where: { id, userId },
  });
  return deleted.count;
}

export async function setStatus(
  userId: string,
  id: string,
  status: OrderStatus
): Promise<number> {
  const updated = await prisma.order.updateMany({
    where: { id, userId },
    data: { status },
  });
  return updated.count;
}

export async function findByTracking(
  userId: string,
  trackings: string[]
): Promise<TrackingOrderMatch[]> {
  if (trackings.length === 0) {
    return [];
  }

  const results: TrackingOrderMatch[] = [];

  for (let i = 0; i < trackings.length; i += CHUNK_SIZE) {
    const chunk = trackings.slice(i, i + CHUNK_SIZE);
    const matches = await prisma.order.findMany({
      where: {
        userId,
        trackingNumber: { in: chunk },
      },
      select: {
        id: true,
        orderNo: true,
        trackingNumber: true,
        totalAmount: true,
        status: true,
        customer: {
          select: {
            name: true,
          },
        },
      },
    });
    results.push(...matches);
  }

  return results;
}

export async function findSummariesByIds(
  userId: string,
  ids: string[]
): Promise<OrderSummary[]> {
  if (ids.length === 0) {
    return [];
  }

  const results: OrderSummary[] = [];

  for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
    const chunk = ids.slice(i, i + CHUNK_SIZE);
    const rows = await prisma.order.findMany({
      where: {
        userId,
        id: { in: chunk },
      },
      select: {
        id: true,
        orderNo: true,
        status: true,
        totalAmount: true,
        trackingNumber: true,
        customer: {
          select: {
            name: true,
          },
        },
      },
    });

    for (const row of rows) {
      results.push({
        id: row.id,
        orderNo: row.orderNo,
        status: row.status,
        totalAmount: row.totalAmount,
        trackingNumber: row.trackingNumber,
        customerName: row.customer.name,
      });
    }
  }

  return results;
}

export async function markPaid(
  userId: string,
  orderIds: string[]
): Promise<number> {
  if (orderIds.length === 0) {
    return 0;
  }

  const updated = await prisma.order.updateMany({
    where: {
      userId,
      id: { in: orderIds },
    },
    data: {
      status: "PAID",
    },
  });

  return updated.count;
}

export async function listByCustomer(
  userId: string,
  customerId: string,
  excludeOrderId?: string,
  limit = 10
): Promise<OrderWithCustomer[]> {
  return prisma.order.findMany({
    where: {
      userId,
      customerId,
      ...(excludeOrderId ? { id: { not: excludeOrderId } } : {}),
    },
    include: ORDER_WITH_CUSTOMER_INCLUDE,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
}

export async function countReturnedByCustomer(
  userId: string,
  customerId: string
): Promise<number> {
  return prisma.order.count({
    where: {
      userId,
      customerId,
      status: "RETURNED",
    },
  });
}

export async function createManyOrders(
  userId: string,
  rows: CreateManyOrderRow[]
): Promise<number> {
  if (rows.length === 0) {
    return 0;
  }

  const created = await prisma.order.createMany({
    data: rows.map((row) => ({
      userId,
      customerId: row.customerId,
      product: row.product,
      quantity: row.quantity,
      totalAmount: row.totalAmount,
      address: row.address,
      courierName: row.courierName ?? null,
      trackingNumber: row.trackingNumber ?? null,
      status: row.status ?? "PENDING",
    })),
  });

  return created.count;
}

export interface OrderStatusAggregateRow {
  status: OrderStatus;
  count: number;
  totalAmount: number;
}

export interface OrdersPerDayRow {
  day: string;
  orders: number;
  returned: number;
}

export async function statusAggregates(
  userId: string,
  from: Date,
  to: Date
): Promise<OrderStatusAggregateRow[]> {
  const grouped = await prisma.order.groupBy({
    by: ["status"],
    where: {
      userId,
      createdAt: {
        gte: from,
        lt: to,
      },
    },
    _count: { _all: true },
    _sum: { totalAmount: true },
  });

  return grouped.map((row) => ({
    status: row.status,
    count:
      typeof row._count === "object" && row._count ? (row._count._all ?? 0) : 0,
    totalAmount: row._sum?.totalAmount ?? 0,
  }));
}

export async function ordersPerDay(
  userId: string,
  from: Date,
  to: Date
): Promise<OrdersPerDayRow[]> {
  // Prisma stores DateTime columns in Postgres as `timestamp without time zone` in UTC.
  // The first AT TIME ZONE 'UTC' interprets the stored timestamp as UTC (timestamptz),
  // and the second AT TIME ZONE 'Asia/Karachi' converts it to Pakistan wall-clock time
  // before casting to ::date so late-night PKT orders (19:00-23:59 UTC) bucket properly.
  const rows = await prisma.$queryRaw<OrdersPerDayRow[]>(Prisma.sql`
    SELECT to_char((("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Karachi')::date, 'YYYY-MM-DD') AS day,
           COUNT(*)::int AS orders,
           COUNT(*) FILTER (WHERE "status" = 'RETURNED')::int AS returned
    FROM "Order"
    WHERE "userId" = ${userId} AND "createdAt" >= ${from} AND "createdAt" < ${to}
    GROUP BY 1 ORDER BY 1
  `);

  return rows.map((row) => ({
    day: row.day,
    orders: Number(row.orders),
    returned: Number(row.returned),
  }));
}
