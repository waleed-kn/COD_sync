import * as React from "react";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export interface AppShellUser {
  id: string;
  name: string;
  email: string;
  initials: string;
}

export interface AppShellProps {
  user: AppShellUser;
  logoutAction?: () => Promise<void>;
  children: React.ReactNode;
}

export function AppShell({ user, logoutAction, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh w-full bg-bg text-text">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col sm:pl-[72px] lg:pl-[240px]">
        <TopBar user={user} logoutAction={logoutAction} />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 sm:pb-8 lg:px-8">
          {children}
        </main>
      </div>

      <BottomNav logoutAction={logoutAction} />
    </div>
  );
}
