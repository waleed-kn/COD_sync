export type NavIconName =
  | "dashboard"
  | "orders"
  | "capture"
  | "reconcile"
  | "customers"
  | "reports"
  | "settings";

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  href: string;
  icon: NavIconName;
  disabled?: boolean;
  badge?: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    shortLabel: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
  },
  {
    id: "orders",
    label: "Orders",
    shortLabel: "Orders",
    href: "/orders",
    icon: "orders",
  },
  {
    id: "capture",
    label: "Chat to Order",
    shortLabel: "Chat",
    href: "/capture",
    icon: "capture",
  },
  {
    id: "reconcile",
    label: "Reconciliation",
    shortLabel: "Reconcile",
    href: "/reconcile",
    icon: "reconcile",
  },
  {
    id: "customers",
    label: "Customers",
    href: "/customers",
    icon: "customers",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/reports",
    icon: "reports",
    disabled: true,
    badge: "Soon",
  },
];

export const SETTINGS_NAV_ITEM: NavItem = {
  id: "settings",
  label: "Settings",
  href: "/settings",
  icon: "settings",
};

export const MOBILE_BAR_NAV_IDS = [
  "dashboard",
  "orders",
  "capture",
  "reconcile",
] as const;

export function isRouteActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
}
