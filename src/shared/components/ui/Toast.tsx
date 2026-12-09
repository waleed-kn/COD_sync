"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export type ToastVariant = "success" | "error" | "info";

export interface ToastProps {
  variant?: ToastVariant;
  title: string;
  description?: string;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_CONFIG: Record<
  ToastVariant,
  { icon: React.ReactNode; iconWrapClass: string; borderClass: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
    iconWrapClass: "bg-primary-soft text-primary",
    borderClass: "border-primary/25",
  },
  error: {
    icon: <AlertCircle className="h-[18px] w-[18px]" strokeWidth={1.5} />,
    iconWrapClass: "bg-danger-soft text-danger",
    borderClass: "border-danger/30",
  },
  info: {
    icon: <Info className="h-[18px] w-[18px]" strokeWidth={1.5} />,
    iconWrapClass: "bg-sand/60 text-text",
    borderClass: "border-border",
  },
};

export function Toast({
  variant = "success",
  title,
  description,
  onDismiss,
  className,
}: ToastProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className={cn(
        "flex w-full max-w-sm items-start gap-3 rounded-card border bg-surface p-3.5 shadow-card",
        config.borderClass,
        className
      )}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-control",
          config.iconWrapClass
        )}
        aria-hidden="true"
      >
        {config.icon}
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-medium text-text">{title}</p>
        {description && (
          <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-muted transition-colors hover:bg-bg hover:text-text cursor-pointer sm:h-8 sm:w-8"
        >
          <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
