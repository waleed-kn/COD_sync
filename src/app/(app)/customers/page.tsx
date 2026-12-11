import { requireUser } from "@/modules/auth";
import {
  CustomersView,
  listCustomers,
  listCustomersQuerySchema,
} from "@/modules/customers";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const parsed = listCustomersQuerySchema.safeParse({
    q: typeof params.q === "string" ? params.q : undefined,
    page: typeof params.page === "string" ? params.page : undefined,
  });

  const query = parsed.success
    ? parsed.data
    : { q: undefined, page: 1, pageSize: 20 };

  const result = await listCustomers(user.id, query);

  return (
    <CustomersView
      customers={result.items}
      total={result.total}
      page={result.page}
      pageSize={result.pageSize}
      initialQuery={query.q ?? ""}
    />
  );
}
