"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Banknote,
  Calendar,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageSquareText,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { StatusBadge } from "@/shared/components/ui";
import type { PreviewOrderRow } from "@/shared/content/marketing";
import { cn } from "@/shared/lib/cn";
import { EASE_OUT_EXPO, SPRING_GENTLE } from "@/shared/components/marketing/motion-variants";

export interface DashboardPreviewCardProps {
  orders: PreviewOrderRow[];
}

type PreviewTabId = "dashboard" | "orders" | "capture" | "reconcile";

const PREVIEW_TABS: ReadonlyArray<{
  id: PreviewTabId;
  label: string;
  urlPath: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: "dashboard", label: "Dashboard", urlPath: "/dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", urlPath: "/orders", icon: ClipboardList },
  { id: "capture", label: "Chat to Order", urlPath: "/capture", icon: MessageSquareText },
  { id: "reconcile", label: "Reconciliation", urlPath: "/reconcile", icon: RefreshCw },
];

const PREVIEW_KPIS = [
  {
    label: "Total Orders",
    value: "48",
    delta: "↑ 12%",
    deltaTone: "primary" as const,
    icon: ShoppingBag,
    iconWrap: "bg-accent-soft text-status-pending-text",
  },
  {
    label: "Delivered",
    value: "34",
    delta: "↑ 18%",
    deltaTone: "primary" as const,
    icon: CheckCircle2,
    iconWrap: "bg-primary-soft text-primary",
  },
  {
    label: "COD Amount",
    value: "PKR 182,400",
    delta: "↑ 14%",
    deltaTone: "primary" as const,
    icon: Banknote,
    iconWrap: "bg-primary-soft text-primary",
  },
  {
    label: "Unmatched",
    value: "3",
    delta: "Review",
    deltaTone: "warn" as const,
    icon: AlertTriangle,
    iconWrap: "bg-accent-soft text-status-pending-text",
  },
] as const;

export function DashboardPreviewCard({ orders }: DashboardPreviewCardProps) {
  const [activeTab, setActiveTab] = React.useState<PreviewTabId>("dashboard");
  const cardRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();

  const currentTabMeta =
    PREVIEW_TABS.find((t) => t.id === activeTab) ?? PREVIEW_TABS[0];

  return (
    <div
      ref={cardRef}
      aria-label="Interactive CODSync workspace preview"
      className="overflow-hidden rounded-[18px] border border-border bg-surface shadow-[0_28px_70px_-28px_rgba(30,36,32,0.22)]"
    >
      {/* Minimalist browser window chrome */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-bg/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </div>

        <div className="tnum flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-1 text-[11px] text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          <span>app.codsync.pk{currentTabMeta.urlPath}</span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary-soft/80 px-2.5 py-0.5 text-[10px] font-medium text-primary">
          Interactive
        </span>
      </div>

      {/* Mobile horizontal tab switcher (< 768px) */}
      <div
        role="tablist"
        aria-label="Preview workspace views"
        className="flex items-center gap-1.5 overflow-x-auto border-b border-border bg-sidebar px-3 py-2.5 md:hidden"
      >
        {PREVIEW_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-control px-3 text-xs font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-sidebar-active-bg text-sidebar-active-text"
                  : "text-sidebar-text hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main split workspace */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Desktop interactive dark sidebar */}
        <aside className="hidden md:flex md:col-span-3 flex-col justify-between bg-sidebar p-4 text-sidebar-text">
          <div>
            <div className="mb-5 flex items-center gap-2.5 px-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-control bg-sand/15 text-sand">
                <Package className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="font-wordmark text-base font-semibold tracking-tight text-sidebar-active-text">
                CODSync
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Preview workspace navigation"
              className="space-y-1"
            >
              {PREVIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "relative flex h-9 w-full items-center gap-2.5 rounded-control px-3 text-left text-xs font-medium transition-colors cursor-pointer",
                      isActive
                        ? "text-sidebar-active-text"
                        : "text-sidebar-text hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="preview-sidebar-active-pill"
                        transition={SPRING_GENTLE}
                        className="absolute inset-0 rounded-control bg-sidebar-active-bg"
                      />
                    )}
                    <Icon
                      className="relative z-10 h-4 w-4 shrink-0"
                      strokeWidth={1.6}
                    />
                    <span className="relative z-10 truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-control border border-white/10 bg-white/[0.04] p-3">
            <p className="text-[10px] font-medium text-sidebar-active-text">
              Noor Apparel
            </p>
            <p className="mt-0.5 text-[10px] text-sidebar-text/75">
              4 couriers connected
            </p>
          </div>
        </aside>

        {/* Right interactive preview canvas */}
        <div className="min-h-[360px] bg-bg/70 p-4 sm:p-6 md:col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                {/* Header (no personal name) */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold tracking-tight text-text">
                      Store Overview
                    </p>
                    <p className="text-xs text-text-muted">
                      Here&apos;s what&apos;s happening with your COD orders today.
                    </p>
                  </div>
                  <span className="tnum inline-flex items-center gap-1.5 rounded-control border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium text-text-muted shadow-card">
                    <Calendar className="h-3.5 w-3.5 text-text-faint" strokeWidth={1.5} aria-hidden="true" />
                    Last 7 days
                  </span>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                  {PREVIEW_KPIS.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                      <div
                        key={kpi.label}
                        className="min-w-0 rounded-card border border-border bg-surface p-3 shadow-card"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                              kpi.iconWrap
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                          </span>
                          <span className="truncate text-[11px] font-medium text-text-muted">
                            {kpi.label}
                          </span>
                        </div>
                        <p className="tnum mt-2 truncate text-sm font-semibold text-text sm:text-base">
                          {kpi.value}
                        </p>
                        <p
                          className={cn(
                            "tnum mt-0.5 text-[10px] font-medium",
                            kpi.deltaTone === "primary"
                              ? "text-primary"
                              : "text-status-pending-text"
                          )}
                        >
                          {kpi.delta}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Smooth SVG Area Chart + Recent Orders */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                  {/* Smooth Area Chart */}
                  <div className="rounded-card border border-border bg-surface p-4 shadow-card lg:col-span-6">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text">
                        Order Overview
                      </span>
                      <span className="flex items-center gap-3 text-[10px] text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-primary" />
                          Delivered
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-accent" />
                          Returned
                        </span>
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 280 118"
                      className="h-[118px] w-full overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="preview-delivered-grad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--sage)" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="var(--sage)" stopOpacity="0.02" />
                        </linearGradient>
                        <linearGradient id="preview-returned-grad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal subtle gridlines */}
                      {[20, 50, 80, 108].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="280"
                          y2={y}
                          stroke="var(--border)"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                      ))}

                      {/* Delivered area fill */}
                      <path
                        d="M0 86 C 35 72, 55 58, 92 62 C 130 66, 155 36, 192 40 C 228 44, 250 18, 280 12 L280 108 L0 108 Z"
                        fill="url(#preview-delivered-grad)"
                      />

                      {/* Delivered smooth curve */}
                      <motion.path
                        d="M0 86 C 35 72, 55 58, 92 62 C 130 66, 155 36, 192 40 C 228 44, 250 18, 280 12"
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={inView ? { pathLength: 1 } : undefined}
                        transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                      />

                      {/* Returned area fill */}
                      <path
                        d="M0 102 C 35 96, 60 90, 96 93 C 132 96, 162 82, 198 86 C 232 89, 254 78, 280 74 L280 108 L0 108 Z"
                        fill="url(#preview-returned-grad)"
                      />

                      {/* Returned smooth curve */}
                      <motion.path
                        d="M0 102 C 35 96, 60 90, 96 93 C 132 96, 162 82, 198 86 C 232 89, 254 78, 280 74"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={inView ? { pathLength: 1 } : undefined}
                        transition={{ duration: 1.1, delay: 0.15, ease: EASE_OUT_EXPO }}
                      />
                    </svg>

                    <div className="tnum mt-1 flex items-center justify-between text-[10px] text-text-muted">
                      <span>Dec 3</span>
                      <span>Dec 5</span>
                      <span>Dec 7</span>
                      <span>Dec 9</span>
                    </div>
                  </div>

                  {/* Recent Orders */}
                  <div className="rounded-card border border-border bg-surface p-4 shadow-card lg:col-span-6">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-text">
                        Recent Orders
                      </span>
                      <span className="text-[11px] font-medium text-primary">
                        Live feed
                      </span>
                    </div>

                    <ul className="divide-y divide-border/70">
                      {orders.map((o) => (
                        <li
                          key={o.orderNo}
                          className="flex items-center justify-between gap-2 py-2 text-xs first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">
                              {o.customer}
                            </p>
                            <p className="tnum text-[10px] text-text-muted">
                              {o.orderNo}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <StatusBadge status={o.status} />
                            <span className="tnum hidden sm:inline text-xs font-medium text-text">
                              {o.amount}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "orders" && (
              <motion.div
                key="orders"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-text">Orders</p>
                    <p className="text-xs text-text-muted">
                      Filter by status, courier, or tracking number in one place.
                    </p>
                  </div>
                  <span className="rounded-control bg-primary px-3 py-1.5 text-xs font-medium text-white">
                    + Add Order
                  </span>
                </div>

                <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
                  <ul className="divide-y divide-border/70">
                    {orders.map((o) => (
                      <li
                        key={o.orderNo}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="tnum font-medium text-text-muted">
                            {o.orderNo}
                          </span>
                          <span className="truncate font-medium text-text">
                            {o.customer}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <StatusBadge status={o.status} />
                          <span className="tnum font-semibold text-text">
                            {o.amount}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {activeTab === "capture" && (
              <motion.div
                key="capture"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-text">
                      AI Chat to Order
                    </p>
                    <p className="text-xs text-text-muted">
                      Paste a WhatsApp message and review the extracted order before
                      saving.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-medium text-primary">
                    <Sparkles className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    50 daily credits
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-card border border-primary/20 bg-primary-soft/30 p-3.5 text-xs leading-relaxed text-text">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                      Pasted WhatsApp Chat
                    </p>
                    <p>
                      Assalam o Alaikum! 1 black t-shirt size L bhej dein.
                      Address: Phase 6, Hayatabad Peshawar. Number 0301 2345678.
                    </p>
                  </div>
                  <div className="space-y-2 rounded-card border border-border bg-surface p-3.5 text-xs shadow-card">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                      Extracted Draft
                    </p>
                    <div className="flex justify-between">
                      <span className="text-text-muted">Customer</span>
                      <span className="font-medium text-text">Ali Raza</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">Phone</span>
                      <span className="tnum font-medium text-text">
                        923012345678
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">Product</span>
                      <span className="font-medium text-text">
                        Black T-Shirt (L)
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "reconcile" && (
              <motion.div
                key="reconcile"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                <div>
                  <p className="text-base font-semibold text-text">
                    Courier Settlement Reconciliation
                  </p>
                  <p className="text-xs text-text-muted">
                    Match courier CSV payouts against your orders and spot
                    missing PKR instantly.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-card border border-primary/25 bg-primary-soft/40 p-3">
                    <p className="text-[11px] font-medium text-primary">Matched</p>
                    <p className="tnum mt-1 text-lg font-semibold text-text">42</p>
                    <p className="tnum text-[10px] text-primary">PKR 152,600</p>
                  </div>
                  <div className="rounded-card border border-accent/30 bg-accent-soft/45 p-3">
                    <p className="text-[11px] font-medium text-status-pending-text">
                      Unmatched
                    </p>
                    <p className="tnum mt-1 text-lg font-semibold text-text">5</p>
                    <p className="tnum text-[10px] text-status-pending-text">
                      PKR 12,400
                    </p>
                  </div>
                  <div className="rounded-card border border-danger/25 bg-danger-soft/45 p-3">
                    <p className="text-[11px] font-medium text-danger">Mismatch</p>
                    <p className="tnum mt-1 text-lg font-semibold text-text">3</p>
                    <p className="tnum text-[10px] text-danger">PKR 8,750</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
