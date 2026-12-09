import * as React from "react";
import { logoutAction } from "@/app/(auth)/actions";
import { requireUser } from "@/modules/auth";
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
  const user = await requireUser();

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.name || user.email,
        email: user.email,
        initials: getInitials(user.name, user.email),
      }}
      logoutAction={logoutAction}
    >
      {children}
    </AppShell>
  );
}
