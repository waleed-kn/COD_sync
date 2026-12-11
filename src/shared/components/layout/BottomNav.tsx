"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, MoreHorizontal } from "lucide-react";
import { Modal } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import { NavIcon } from "./NavIcon";
import {
  isRouteActive,
  MOBILE_BAR_NAV_IDS,
  PRIMARY_NAV_ITEMS,
  SETTINGS_NAV_ITEM,
} from "./nav-items";

export interface BottomNavProps {
  logoutAction?: () => Promise<void>;
}

export function BottomNav({ logoutAction }: BottomNavProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [isLoggingOut, startLogout] = React.useTransition();

  const handleLogout = () => {
    if (!logoutAction || isLoggingOut) return;
    startLogout(async () => {
      await logoutAction();
    });
  };

  const barItems = PRIMARY_NAV_ITEMS.filter((item) =>
    (MOBILE_BAR_NAV_IDS as readonly string[]).includes(item.id)
  );
  const customersItem = PRIMARY_NAV_ITEMS.find((i) => i.id === "customers")!;
  const reportsItem = PRIMARY_NAV_ITEMS.find((i) => i.id === "reports")!;

  const isMoreActive =
    isRouteActive(pathname, customersItem.href) ||
    isRouteActive(pathname, SETTINGS_NAV_ITEM.href);

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <ul className="grid h-16 grid-cols-5 items-stretch">
          {barItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <li key={item.id} className="flex">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] w-full flex-col items-center justify-center gap-1 px-1 text-[11px] transition-colors motion-reduce:transition-none",
                    active
                      ? "font-medium text-primary hover:text-primary"
                      : "font-normal text-text-muted hover:text-text"
                  )}
                >
                  <NavIcon name={item.icon} />
                  <span className="truncate max-w-full">
                    {item.shortLabel ?? item.label}
                  </span>
                </Link>
              </li>
            );
          })}

          <li className="flex">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(true)}
              className={cn(
                "flex min-h-[44px] w-full flex-col items-center justify-center gap-1 px-1 text-[11px] transition-colors motion-reduce:transition-none cursor-pointer",
                isMoreActive || moreOpen
                  ? "font-medium text-primary"
                  : "font-normal text-text-muted hover:text-text"
              )}
            >
              <MoreHorizontal
                className="h-[18px] w-[18px]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>

      <Modal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More"
      >
        <ul className="space-y-1">
          <li>
            <Link
              href={customersItem.href}
              onClick={() => setMoreOpen(false)}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors",
                isRouteActive(pathname, customersItem.href)
                  ? "bg-primary-soft font-medium text-primary hover:text-primary"
                  : "text-text hover:bg-bg hover:text-text"
              )}
            >
              <NavIcon name={customersItem.icon} />
              <span>{customersItem.label}</span>
            </Link>
          </li>

          <li>
            <span
              aria-disabled="true"
              className="flex min-h-11 cursor-not-allowed items-center gap-3 rounded-control px-3 text-sm text-text-faint select-none"
            >
              <NavIcon name={reportsItem.icon} />
              <span>{reportsItem.label}</span>
              <span className="ml-auto rounded-full bg-bg px-2 py-0.5 text-[10px] font-medium text-text-muted border border-border">
                {reportsItem.badge}
              </span>
            </span>
          </li>

          <li>
            <Link
              href={SETTINGS_NAV_ITEM.href}
              onClick={() => setMoreOpen(false)}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors",
                isRouteActive(pathname, SETTINGS_NAV_ITEM.href)
                  ? "bg-primary-soft font-medium text-primary hover:text-primary"
                  : "text-text hover:bg-bg hover:text-text"
              )}
            >
              <NavIcon name={SETTINGS_NAV_ITEM.icon} />
              <span>{SETTINGS_NAV_ITEM.label}</span>
            </Link>
          </li>

          <li className="pt-2 mt-2 border-t border-border">
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60 cursor-pointer"
            >
              <LogOut
                className="h-[18px] w-[18px] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
            </button>
          </li>
        </ul>
      </Modal>
    </>
  );
}
