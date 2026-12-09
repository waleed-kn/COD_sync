import { requireUser } from "@/modules/auth";
import { DashboardView, getDashboardStats } from "@/modules/dashboard";

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboardStats(user.id);

  return (
    <DashboardView
      sellerName={user.name || user.email}
      data={data}
    />
  );
}
