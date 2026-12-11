import { logoutAction } from "@/app/(auth)/actions";
import { getUserProfile, requireUser } from "@/modules/auth";
import { SettingsView } from "@/modules/settings";
import { formatPkFullDate } from "@/shared/lib/format";
import { changePasswordAction, updateProfileAction } from "./actions";

export default async function SettingsPage() {
  const sessionUser = await requireUser();
  const profile = await getUserProfile(sessionUser.id);

  return (
    <SettingsView
      profile={{
        name: profile.name,
        email: profile.email,
        joinedLabel: formatPkFullDate(profile.createdAt),
      }}
      updateProfileAction={updateProfileAction}
      changePasswordAction={changePasswordAction}
      logoutAction={logoutAction}
    />
  );
}
