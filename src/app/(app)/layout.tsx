import * as React from "react";
import { logoutAction } from "@/app/(auth)/actions";
import { getUserProfile, requireUser } from "@/modules/auth";
import { AppShell } from "@/shared/components/layout";

function getInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sessionUser = await requireUser();
  const profile = await getUserProfile(sessionUser.id).catch(() => null);
  const displayName = profile?.name || sessionUser.name || sessionUser.email;
  const email = profile?.email || sessionUser.email;

  return (
    <AppShell
      user={{
        id: sessionUser.id,
        name: displayName,
        email,
        initials: getInitials(displayName, email),
      }}
      logoutAction={logoutAction}
    >
      {children}
    </AppShell>
  );
}
