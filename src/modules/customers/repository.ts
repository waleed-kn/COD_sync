import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/shared/db/prisma";

export interface UpsertCustomerInput {
  name: string;
  phone: string;
}

export interface CustomerRecord {
  id: string;
  userId: string;
  name: string;
  phone: string;
  createdAt: Date;
}

export interface CustomerWithOrdersRecord {
  id: string;
  name: string;
  phone: string;
  createdAt: Date;
  orders: Array<{
    status: OrderStatus;
    totalAmount: number;
    createdAt: Date;
  }>;
}

export interface ListCustomersRepositoryQuery {
  q?: string;
  page: number;
  pageSize: number;
}

const CHUNK_SIZE = 500;

export async function upsertCustomer(
  userId: string,
  input: UpsertCustomerInput
): Promise<CustomerRecord> {
  return prisma.customer.upsert({
    where: {
      userId_phone: {
        userId,
        phone: input.phone,
      },
    },
    create: {
      userId,
      name: input.name,
      phone: input.phone,
    },
    update: {
      name: input.name,
    },
  });
}

export async function upsertManyCustomers(
  userId: string,
  items: UpsertCustomerInput[]
): Promise<Map<string, string>> {
  const deduped = new Map<string, string>();
  for (const item of items) {
    deduped.set(item.phone, item.name);
  }

  const entries = Array.from(deduped.entries()).map(([phone, name]) => ({
    phone,
    name,
  }));

  const phoneToId = new Map<string, string>();

  for (let i = 0; i < entries.length; i += CHUNK_SIZE) {
    const chunk = entries.slice(i, i + CHUNK_SIZE);
    const phones = chunk.map((entry) => entry.phone);

    await prisma.customer.createMany({
      data: chunk.map((entry) => ({
        userId,
        name: entry.name,
        phone: entry.phone,
      })),
      skipDuplicates: true,
    });

    const records = await prisma.customer.findMany({
      where: {
        userId,
        phone: { in: phones },
      },
      select: {
        id: true,
        phone: true,
      },
    });

    for (const record of records) {
      phoneToId.set(record.phone, record.id);
    }
  }

  return phoneToId;
}

export async function findCustomerByPhone(
  userId: string,
  phone: string
): Promise<CustomerRecord | null> {
  return prisma.customer.findUnique({
    where: {
      userId_phone: {
        userId,
        phone,
      },
    },
  });
}

export async function listCustomersWithOrders(
  userId: string,
  query: ListCustomersRepositoryQuery
): Promise<{ items: CustomerWithOrdersRecord[]; total: number }> {
  const trimmedQ = query.q?.trim();
  const digitsOnly = trimmedQ ? trimmedQ.replace(/\D/g, "") : "";
  const normalizedPrefix =
    digitsOnly.startsWith("0") && digitsOnly.length >= 2
      ? `92${digitsOnly.slice(1)}`
      : null;

  const orFilters: Prisma.CustomerWhereInput[] = [];
  if (trimmedQ) {
    orFilters.push({ name: { contains: trimmedQ, mode: "insensitive" } });
    orFilters.push({ phone: { contains: trimmedQ, mode: "insensitive" } });
    if (digitsOnly && digitsOnly !== trimmedQ) {
      orFilters.push({ phone: { contains: digitsOnly } });
    }
    if (normalizedPrefix) {
      orFilters.push({ phone: { contains: normalizedPrefix } });
    }
  }

  const where: Prisma.CustomerWhereInput = {
    userId,
    ...(orFilters.length > 0 ? { OR: orFilters } : {}),
  };

  const skip = (query.page - 1) * query.pageSize;

  const [total, items] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: query.pageSize,
      select: {
        id: true,
        name: true,
        phone: true,
        createdAt: true,
        orders: {
          where: { userId },
          orderBy: { createdAt: "desc" },
          select: {
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
    }),
  ]);

  return { items, total };
}
