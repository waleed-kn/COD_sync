import {
  upsertCustomerByPhone,
  upsertManyCustomersByPhone,
} from "@/modules/customers";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/shared/lib/errors";
import { addDays, listPkDayKeys } from "@/shared/lib/pk-date";
import { normalizeTracking } from "@/shared/lib/tracking";
import { zodFieldErrors } from "@/shared/lib/zod";
import {
  countReturnedByCustomer,
  createManyOrders as repoCreateManyOrders,
  createOrder as repoCreateOrder,
  deleteOrder as repoDeleteOrder,
  findByTracking as repoFindByTracking,
  findOrderById,
  findSummariesByIds as repoFindSummariesByIds,
  listByCustomer,
  listOrders as repoListOrders,
  markPaid as repoMarkPaid,
  ordersPerDay as repoOrdersPerDay,
  setStatus as repoSetStatus,
  statusAggregates as repoStatusAggregates,
  updateOrder as repoUpdateOrder,
  type OrdersPerDayRow,
  type OrderSummary,
  type OrderWithCustomer,
  type TrackingOrderMatch,
} from "./repository";
import { parseOrdersCsv, type CsvRowError } from "./csv-import";
import {
  listOrdersQuerySchema,
  orderStatusSchema,
  type OrderInput,
  type OrderStatusValue,
} from "./schemas";

const DUPLICATE_TRACKING_MESSAGE =
  "This tracking number is already used by another order.";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export interface PaginatedOrders {
  items: OrderWithCustomer[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface OrderDetailResult {
  order: OrderWithCustomer;
  history: OrderWithCustomer[];
  returnedCount: number;
  repeatReturnWarning: boolean;
}

export async function createOrder(
  userId: string,
  input: OrderInput
): Promise<OrderWithCustomer> {
  const customer = await upsertCustomerByPhone(userId, {
    name: input.customerName,
    phone: input.phone,
  });

  try {
    return await repoCreateOrder(userId, customer.id, {
      product: input.product,
      quantity: input.quantity,
      totalAmount: input.totalAmount,
      address: input.address,
      courierName: input.courierName,
      trackingNumber: input.trackingNumber,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ConflictError(DUPLICATE_TRACKING_MESSAGE, {
        trackingNumber: [DUPLICATE_TRACKING_MESSAGE],
      });
    }
    throw error;
  }
}

export async function updateOrder(
  userId: string,
  id: string,
  input: OrderInput
): Promise<OrderWithCustomer> {
  const existing = await findOrderById(userId, id);
  if (!existing) {
    throw new NotFoundError("Order not found.");
  }

  const customer = await upsertCustomerByPhone(userId, {
    name: input.customerName,
    phone: input.phone,
  });

  try {
    const updated = await repoUpdateOrder(userId, id, customer.id, {
      product: input.product,
      quantity: input.quantity,
      totalAmount: input.totalAmount,
      address: input.address,
      courierName: input.courierName,
      trackingNumber: input.trackingNumber,
    });

    if (!updated) {
      throw new NotFoundError("Order not found.");
    }

    return updated;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ConflictError(DUPLICATE_TRACKING_MESSAGE, {
        trackingNumber: [DUPLICATE_TRACKING_MESSAGE],
      });
    }
    throw error;
  }
}

export async function deleteOrder(userId: string, id: string): Promise<void> {
  const count = await repoDeleteOrder(userId, id);
  if (count === 0) {
    throw new NotFoundError("Order not found.");
  }
}

export async function changeStatus(
  userId: string,
  id: string,
  status: unknown
): Promise<OrderStatusValue> {
  const parsed = orderStatusSchema.safeParse(status);
  if (!parsed.success) {
    throw new ValidationError(
      "Invalid order status.",
      zodFieldErrors(parsed.error)
    );
  }

  const count = await repoSetStatus(userId, id, parsed.data);
  if (count === 0) {
    throw new NotFoundError("Order not found.");
  }

  return parsed.data;
}

export async function listOrders(
  userId: string,
  rawQuery: unknown
): Promise<PaginatedOrders> {
  const parsed = listOrdersQuerySchema.safeParse(rawQuery ?? {});
  if (!parsed.success) {
    throw new ValidationError(
      "Invalid order filter parameters.",
      zodFieldErrors(parsed.error)
    );
  }

  const query = parsed.data;
  const { items, total } = await repoListOrders(userId, query);
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize));

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    pageCount,
  };
}

export async function getOrderDetail(
  userId: string,
  id: string
): Promise<OrderDetailResult> {
  const order = await findOrderById(userId, id);
  if (!order) {
    throw new NotFoundError("Order not found.");
  }

  const [history, returnedCount] = await Promise.all([
    listByCustomer(userId, order.customerId, order.id),
    countReturnedByCustomer(userId, order.customerId),
  ]);

  return {
    order,
    history,
    returnedCount,
    repeatReturnWarning: returnedCount >= 2,
  };
}

export async function findOrdersByTracking(
  userId: string,
  numbers: string[]
): Promise<TrackingOrderMatch[]> {
  const unique = Array.from(
    new Set(
      numbers
        .map((n) => normalizeTracking(n))
        .filter((n): n is string => n !== null)
    )
  );

  if (unique.length === 0) {
    return [];
  }

  return repoFindByTracking(userId, unique);
}

export interface ImportOrdersResult {
  imported: number;
  failed: CsvRowError[];
}

const IMPORT_CHUNK_SIZE = 500;

export async function importOrdersCsv(
  userId: string,
  csvText: string
): Promise<ImportOrdersResult> {
  const { validRows, errors } = parseOrdersCsv(csvText);
  const failed: CsvRowError[] = [...errors];

  const trackingNumbers = validRows
    .map((r) => r.data.trackingNumber)
    .filter((t): t is string => Boolean(t));

  const existingTrackings = new Set<string>();
  if (trackingNumbers.length > 0) {
    const matches = await repoFindByTracking(userId, trackingNumbers);
    for (const match of matches) {
      if (match.trackingNumber) {
        existingTrackings.add(match.trackingNumber);
      }
    }
  }

  const rowsToInsert = validRows.filter((row) => {
    if (row.data.trackingNumber && existingTrackings.has(row.data.trackingNumber)) {
      failed.push({
        rowNumber: row.rowNumber,
        reason: "Tracking number already exists",
      });
      return false;
    }
    return true;
  });

  let imported = 0;

  if (rowsToInsert.length > 0) {
    const phoneToCustomerId = await upsertManyCustomersByPhone(
      userId,
      rowsToInsert.map((row) => ({
        name: row.data.customerName,
        phone: row.data.phone,
      }))
    );

    const dbRows = rowsToInsert.map((row) => {
      const customerId = phoneToCustomerId.get(row.data.phone);
      if (!customerId) {
        throw new ValidationError(
          `Could not resolve customer for row ${row.rowNumber}.`
        );
      }
      return {
        customerId,
        product: row.data.product,
        quantity: row.data.quantity,
        totalAmount: row.data.totalAmount,
        address: row.data.address,
        courierName: row.data.courierName,
        trackingNumber: row.data.trackingNumber,
      };
    });

    for (let i = 0; i < dbRows.length; i += IMPORT_CHUNK_SIZE) {
      const chunk = dbRows.slice(i, i + IMPORT_CHUNK_SIZE);
      imported += await repoCreateManyOrders(userId, chunk);
    }
  }

  failed.sort((a, b) => a.rowNumber - b.rowNumber);

  return { imported, failed };
}

export async function markOrdersPaid(
  userId: string,
  orderIds: string[]
): Promise<number> {
  const uniqueIds = Array.from(
    new Set(orderIds.map((id) => id.trim()).filter(Boolean))
  );

  if (uniqueIds.length === 0) {
    return 0;
  }

  return repoMarkPaid(userId, uniqueIds);
}

export interface OrderStatsResult {
  total: number;
  byStatus: Record<OrderStatusValue, number>;
  codAmount: number;
}

export type OrdersPerDayPoint = OrdersPerDayRow;

export async function getOrderStats(
  userId: string,
  from: Date,
  to: Date
): Promise<OrderStatsResult> {
  const rows = await repoStatusAggregates(userId, from, to);

  const byStatus: Record<OrderStatusValue, number> = {
    PENDING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    RETURNED: 0,
    PAID: 0,
  };

  let total = 0;
  let codAmount = 0;

  for (const row of rows) {
    const status = row.status as OrderStatusValue;
    if (status in byStatus) {
      byStatus[status] = row.count;
    }
    total += row.count;
    codAmount += row.totalAmount ?? 0;
  }

  return {
    total,
    byStatus,
    codAmount,
  };
}

export async function getOrdersPerDay(
  userId: string,
  from: Date,
  days: number
): Promise<OrdersPerDayPoint[]> {
  if (days <= 0) {
    return [];
  }

  const to = addDays(from, days);
  const rows = await repoOrdersPerDay(userId, from, to);
  const byDay = new Map(rows.map((r) => [r.day, r]));

  return listPkDayKeys(from, days).map((day) => {
    const found = byDay.get(day);
    return {
      day,
      orders: found ? found.orders : 0,
      returned: found ? found.returned : 0,
    };
  });
}

export async function getOrderSummaries(
  userId: string,
  ids: string[]
): Promise<OrderSummary[]> {
  const uniqueIds = Array.from(
    new Set(ids.map((id) => id.trim()).filter(Boolean))
  );

  if (uniqueIds.length === 0) {
    return [];
  }

  return repoFindSummariesByIds(userId, uniqueIds);
}
