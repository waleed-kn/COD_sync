"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/cn";
import { BrandMark, NavIcon } from "./NavIcon";
import {
  isRouteActive,
  PRIMARY_NAV_ITEMS,
  SETTINGS_NAV_ITEM,
  type NavItem,
} from "./nav-items";

function SidebarNavItem({
  item,
  active,
}: {
  item: NavItem;
  active: boolean;
}) {
  const tooltipText = item.badge ? `${item.label} (${item.badge})` : item.label;

  const baseClasses = cn(
    "group relative flex h-10 items-center rounded-control text-sm transition-colors motion-reduce:transition-none",
    "justify-center px-0 lg:justify-start lg:gap-3 lg:px-3"
  );

  if (item.disabled) {
    return (
      <span
        aria-disabled="true"
        title={tooltipText}
        className={cn(
          baseClasses,
          "cursor-not-allowed text-sidebar-text/45 select-none"
        )}
      >
        <NavIcon name={item.icon} />
        <span className="hidden lg:inline truncate">{item.label}</span>
        {item.badge && (
          <span className="hidden lg:inline-flex ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-sidebar-text/75">
            {item.badge}
          </span>
        )}
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-control bg-sidebar px-2.5 py-1.5 text-xs font-medium text-sidebar-active-text shadow-card ring-1 ring-white/10 group-hover:sm:block lg:group-hover:hidden"
        >
          {tooltipText}
        </span>
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      title={item.label}
      className={cn(
        baseClasses,
        active
          ? "bg-sidebar-active-bg font-medium text-sidebar-active-text hover:bg-sidebar-active-bg hover:text-sidebar-active-text"
          : "text-sidebar-text hover:bg-white/[0.07] hover:text-sidebar-active-text"
      )}
    >
      <NavIcon name={item.icon} />
      <span className="hidden lg:inline truncate">{item.label}</span>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-control bg-sidebar px-2.5 py-1.5 text-xs font-medium text-sidebar-active-text shadow-card ring-1 ring-white/10 group-hover:sm:block group-focus-visible:sm:block lg:group-hover:hidden lg:group-focus-visible:hidden"
      >
        {item.label}
      </span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const settingsActive = isRouteActive(pathname, SETTINGS_NAV_ITEM.href);

  return (
    <aside
      aria-label="Sidebar navigation"
      className="hidden sm:flex sm:w-[72px] lg:w-[240px] sticky top-0 h-dvh shrink-0 flex-col bg-sidebar text-sidebar-text"
    >
      {/* Brand header */}
      <div className="flex h-16 items-center justify-center px-3 lg:justify-start lg:px-5">
        <Link
          href="/dashboard"
          aria-label="CODSync Dashboard"
          className="flex items-center gap-2.5 text-sidebar-active-text hover:text-sidebar-active-text"
        >
          <BrandMark variant="dark" />
          <span className="hidden lg:inline font-wordmark text-lg font-semibold tracking-tight text-sidebar-active-text">
            CODSync
          </span>
        </Link>
      </div>

      {/* Main navigation */}
      <nav aria-label="Main navigation" className="flex-1 px-2.5 py-3 lg:px-3">
        <ul className="space-y-1">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <SidebarNavItem
                item={item}
                active={!item.disabled && isRouteActive(pathname, item.href)}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom pinned Settings */}
      <div className="mt-auto border-t border-white/10 px-2.5 py-3 lg:px-3">
        <SidebarNavItem item={SETTINGS_NAV_ITEM} active={settingsActive} />
      </div>
    </aside>
  );
}
