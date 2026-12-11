"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { AppShellUser } from "./AppShell";
import { BrandMark } from "./NavIcon";

export interface TopBarProps {
  user: AppShellUser;
  logoutAction?: () => Promise<void>;
}

export function TopBar({ user, logoutAction }: TopBarProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [isLoggingOut, startLogout] = React.useTransition();
  const menuRef = React.useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    if (!logoutAction || isLoggingOut) return;
    startLogout(async () => {
      await logoutAction();
    });
  };

  React.useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 w-full items-center justify-between border-b border-border/70 bg-bg/95 px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile logo mark only; desktop stays empty */}
      <div className="flex items-center">
        <Link
          href="/dashboard"
          aria-label="CODSync Dashboard"
          className="flex items-center gap-2 text-text hover:text-text sm:hidden"
        >
          <BrandMark variant="light" />
          <span className="font-wordmark text-base font-semibold tracking-tight text-text">
            CODSync
          </span>
        </Link>
      </div>

      {/* Right: Notification bell + user menu */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          aria-label="Notifications"
          className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-surface hover:text-text cursor-pointer"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="User menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 sm:h-10 items-center gap-2 rounded-control px-2 text-sm text-text transition-colors hover:bg-surface cursor-pointer"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar text-xs font-medium text-sidebar-active-text"
              aria-hidden="true"
            >
              {user.initials}
            </span>
            <span className="hidden sm:inline max-w-[160px] truncate text-sm font-medium text-text">
              {user.name}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-text-muted transition-transform motion-reduce:transition-none",
                menuOpen && "rotate-180"
              )}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Account options"
              className="absolute right-0 mt-1.5 w-48 rounded-card border border-border bg-surface p-1.5 shadow-card"
            >
              <div className="border-b border-border px-2.5 py-2 sm:hidden">
                <p className="truncate text-sm font-medium text-text">
                  {user.name}
                </p>
                <p className="truncate text-xs text-text-muted">{user.email}</p>
              </div>

              <Link
                href="/dashboard"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-control px-2.5 text-sm text-text transition-colors hover:bg-bg hover:text-text"
              >
                <LayoutDashboard
                  className="h-[18px] w-[18px] text-text-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Dashboard</span>
              </Link>

              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-control px-2.5 text-sm text-text transition-colors hover:bg-bg hover:text-text"
              >
                <Settings
                  className="h-[18px] w-[18px] text-text-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Settings</span>
              </Link>

              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex h-10 w-full items-center gap-2.5 rounded-control px-2.5 text-left text-sm text-danger transition-colors hover:bg-danger-soft disabled:opacity-60 cursor-pointer"
              >
                <LogOut
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
