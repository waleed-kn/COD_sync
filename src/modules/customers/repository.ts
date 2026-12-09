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
