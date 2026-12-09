import { requireUser } from "@/modules/auth";
import { DashboardView } from "@/modules/dashboard";
import { MOCK_DASHBOARD_DATA } from "@/shared/mock/dashboard";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <DashboardView
      sellerName={user.name || user.email}
      data={MOCK_DASHBOARD_DATA}
    />
  );
}
