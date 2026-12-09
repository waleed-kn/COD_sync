import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  MessageSquareText,
  Package,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { NavIconName } from "./nav-items";

export function NavIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  const iconClass = cn("h-[18px] w-[18px] shrink-0", className);

  switch (name) {
    case "dashboard":
      return <LayoutDashboard className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "orders":
      return <ClipboardList className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "capture":
      return <MessageSquareText className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "reconcile":
      return <RefreshCw className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "customers":
      return <Users className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "reports":
      return <BarChart3 className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={1.5} aria-hidden="true" />;
  }
}

export function BrandMark({ variant = "dark" }: { variant?: "dark" | "light" }) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-control",
        variant === "dark"
          ? "bg-sand/15 text-sand"
          : "bg-sidebar text-sand"
      )}
      aria-hidden="true"
    >
      <Package className="h-[18px] w-[18px]" strokeWidth={1.5} />
    </span>
  );
}
