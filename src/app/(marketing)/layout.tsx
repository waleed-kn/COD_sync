import * as React from "react";
import { getCurrentUser } from "@/modules/auth";
import { PublicFooter, PublicNav } from "@/shared/components/layout";
import { MotionProvider } from "@/shared/components/marketing/MotionProvider";

export default async function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <MotionProvider>
      <div className="flex min-h-dvh flex-col bg-bg text-text">
        <PublicNav isAuthenticated={Boolean(user)} />
        <main className="flex-1">{children}</main>
        <PublicFooter />
      </div>
    </MotionProvider>
  );
}
