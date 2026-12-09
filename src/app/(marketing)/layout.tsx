import * as React from "react";
import { PublicFooter, PublicNav } from "@/shared/components/layout";
import { MotionProvider } from "@/shared/components/marketing/MotionProvider";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <MotionProvider>
      <div className="flex min-h-dvh flex-col bg-bg text-text">
        <PublicNav />
        <main className="flex-1">{children}</main>
        <PublicFooter />
      </div>
    </MotionProvider>
  );
}
