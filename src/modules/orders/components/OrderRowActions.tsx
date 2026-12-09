"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Eye,
  MoreVertical,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { OrderStatusValue } from "../schemas";
import { ORDER_STATUS_OPTIONS, type OrderRowItem } from "./types";

export interface OrderRowActionsProps {
  order: OrderRowItem;
  onChangeStatus: (orderId: string, status: OrderStatusValue) => void;
  onRequestDelete: (order: OrderRowItem) => void;
}

export function OrderRowActions({
  order,
  onChangeStatus,
  onRequestDelete,
}: OrderRowActionsProps) {
  const [open, setOpen] = React.useState(false);
  const [statusOpen, setStatusOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setStatusOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setStatusOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex justify-end">
      <button
        type="button"
        aria-label={`Actions for ${order.orderNo}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          setStatusOpen(false);
        }}
        className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={`Actions for ${order.orderNo}`}
          className="absolute right-0 top-full z-40 mt-1 w-48 rounded-card border border-border bg-surface p-1.5 shadow-card"
        >
          <Link
            href={`/orders/${order.id}`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex h-9 items-center gap-2.5 rounded-control px-2.5 text-sm text-text transition-colors hover:bg-bg hover:text-text"
          >
            <Eye
              className="h-4 w-4 text-text-muted"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>View</span>
          </Link>

          <Link
            href={`/orders/${order.id}/edit`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex h-9 items-center gap-2.5 rounded-control px-2.5 text-sm text-text transition-colors hover:bg-bg hover:text-text"
          >
            <Pencil
              className="h-4 w-4 text-text-muted"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Edit</span>
          </Link>

          <div>
            <button
              type="button"
              role="menuitem"
              aria-expanded={statusOpen}
              onClick={() => setStatusOpen((prev) => !prev)}
              className="flex h-9 w-full items-center justify-between gap-2 rounded-control px-2.5 text-sm text-text transition-colors hover:bg-bg cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <RefreshCw
                  className="h-4 w-4 text-text-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Change status</span>
              </span>
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 text-text-muted transition-transform motion-reduce:transition-none",
                  statusOpen && "rotate-90"
                )}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>

            {statusOpen && (
              <div className="my-1 ml-3 space-y-0.5 border-l border-border pl-2">
                {ORDER_STATUS_OPTIONS.map((opt) => {
                  const isCurrent = order.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isCurrent}
                      onClick={() => {
                        onChangeStatus(order.id, opt.value);
                        setOpen(false);
                        setStatusOpen(false);
                      }}
                      className={cn(
                        "flex h-8 w-full items-center justify-between rounded-control px-2 text-xs transition-colors cursor-pointer",
                        isCurrent
                          ? "bg-primary-soft/70 font-medium text-primary"
                          : "text-text-muted hover:bg-bg hover:text-text"
                      )}
                    >
                      <span>{opt.label}</span>
                      {isCurrent && (
                        <Check
                          className="h-3.5 w-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setStatusOpen(false);
              onRequestDelete(order);
            }}
            className="flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-sm text-danger transition-colors hover:bg-danger-soft cursor-pointer"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
