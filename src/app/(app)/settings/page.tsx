import { requireUser } from "@/modules/auth";

export default async function SettingsPage() {
  await requireUser();

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight text-text">
        Settings
      </h1>
    </section>
  );
}
