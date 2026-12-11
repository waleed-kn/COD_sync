import { ValidationError } from "@/shared/lib/errors";
import { NORMALIZED_PHONE_REGEX } from "@/shared/lib/phone";
import {
  listCustomersWithOrders,
  upsertCustomer,
  upsertManyCustomers,
  type CustomerRecord,
  type UpsertCustomerInput,
} from "./repository";
import {
  listCustomersQuerySchema,
  type ListCustomersQuery,
} from "./schemas";

const REPEAT_RETURN_THRESHOLD = 2;

export interface CustomerDirectoryItem {
  id: string;
  name: string;
  phone: string;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  totalCodPkr: number;
  lastOrderAt: string | null;
  createdAt: string;
  isRepeatReturn: boolean;
}

export interface PaginatedCustomers {
  items: CustomerDirectoryItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function assertNormalizedPhone(phone: string): void {
  if (!NORMALIZED_PHONE_REGEX.test(phone)) {
    throw new ValidationError(
      "Phone number must be normalized to 92XXXXXXXXXX format.",
      { phone: ["Enter a valid Pakistani phone number."] }
    );
  }
}

export async function upsertCustomerByPhone(
  userId: string,
  input: UpsertCustomerInput
): Promise<CustomerRecord> {
  assertNormalizedPhone(input.phone);

  return upsertCustomer(userId, {
    name: input.name.trim(),
    phone: input.phone,
  });
}

export async function upsertManyCustomersByPhone(
  userId: string,
  items: UpsertCustomerInput[]
): Promise<Map<string, string>> {
  const sanitized = items.map((item) => {
    assertNormalizedPhone(item.phone);
    return {
      name: item.name.trim(),
      phone: item.phone,
    };
  });

  if (sanitized.length === 0) {
    return new Map<string, string>();
  }

  return upsertManyCustomers(userId, sanitized);
}

export async function listCustomers(
  userId: string,
  rawQuery?: Partial<ListCustomersQuery>
): Promise<PaginatedCustomers> {
  const parsed = listCustomersQuerySchema.safeParse(rawQuery ?? {});
  const query: ListCustomersQuery = parsed.success
    ? parsed.data
    : { q: undefined, page: 1, pageSize: 20 };

  const { items, total } = await listCustomersWithOrders(userId, query);

  const mapped: CustomerDirectoryItem[] = items.map((customer) => {
    let deliveredOrders = 0;
    let returnedOrders = 0;
    let totalCodPkr = 0;

    for (const order of customer.orders) {
      totalCodPkr += order.totalAmount;
      if (order.status === "DELIVERED" || order.status === "PAID") {
        deliveredOrders += 1;
      } else if (order.status === "RETURNED") {
        returnedOrders += 1;
      }
    }

    const latestOrder = customer.orders[0];

    return {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      totalOrders: customer.orders.length,
      deliveredOrders,
      returnedOrders,
      totalCodPkr,
      lastOrderAt: latestOrder ? latestOrder.createdAt.toISOString() : null,
      createdAt: customer.createdAt.toISOString(),
      isRepeatReturn: returnedOrders >= REPEAT_RETURN_THRESHOLD,
    };
  });

  return {
    items: mapped,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}
