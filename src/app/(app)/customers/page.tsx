import { requireUser } from "@/modules/auth";

export default async function CustomersPage() {
  await requireUser();

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight text-text">
        Customers
      </h1>
    </section>
  );
}
