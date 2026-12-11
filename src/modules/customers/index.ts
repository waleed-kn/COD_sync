import "server-only";

export {
  listCustomers,
  upsertCustomerByPhone,
  upsertManyCustomersByPhone,
} from "./service";
export type {
  CustomerDirectoryItem,
  PaginatedCustomers,
} from "./service";

export { listCustomersQuerySchema } from "./schemas";
export type { ListCustomersQuery } from "./schemas";

export { CustomersSkeleton, CustomersView } from "./components";
