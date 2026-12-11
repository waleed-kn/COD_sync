import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { BrandMark } from "@/shared/components/layout/NavIcon";
import { BRAND_FEATURES, type FeatureIconKey } from "@/shared/content/marketing";

function FeatureIcon({ type }: { type: FeatureIconKey }) {
  const cls = "h-[18px] w-[18px] text-primary shrink-0";
  switch (type) {
    case "ai":
      return <Sparkles className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case "track":
      return <ClipboardCheck className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case "verify":
      return <CheckCircle2 className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case "customers":
      return <Users className={cls} strokeWidth={1.5} aria-hidden="true" />;
  }
}

export interface AuthSplitLayoutProps {
  children: React.ReactNode;
}

export function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  return (
    <div className="min-h-dvh w-full bg-bg text-text lg:grid lg:grid-cols-2">
      {/* Left column: centered auth card (max 420px) */}
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-control px-2 -ml-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <Link
              href="/"
              aria-label="CODSync Home"
              className="inline-flex items-center gap-2 text-text hover:text-text"
            >
              <BrandMark variant="light" />
              <span className="font-wordmark text-lg font-semibold tracking-tight text-text">
                CODSync
              </span>
            </Link>
          </div>

          {children}
        </div>
      </main>

      {/* Right column: soft sand brand panel (1024px+ only) */}
      <aside
        aria-label="About CODSync"
        className="hidden lg:flex lg:flex-col lg:justify-between border-l border-border bg-sand/45 p-12 xl:p-16"
      >
        <div className="max-w-md space-y-8 my-auto">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark variant="light" />
              <span className="font-wordmark text-2xl font-semibold tracking-tight text-text">
                CODSync
              </span>
            </div>
            <p className="text-lg font-medium text-text">
              Smarter Orders. Verified Payments.
            </p>
            <p className="text-sm leading-relaxed text-text-muted">
              A calm workspace for Pakistani online sellers to capture WhatsApp
              orders and reconcile courier COD settlements without spreadsheets.
            </p>
          </div>

          <ul className="space-y-4">
            {BRAND_FEATURES.map((feature) => (
              <li key={feature.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border bg-surface shadow-card">
                  <FeatureIcon type={feature.icon} />
                </span>
                <div>
                  <p className="text-sm font-medium text-text">
                    {feature.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-muted">
                    {feature.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-text-muted">
          Built for Small Online Sellers in Pakistan
        </p>
      </aside>
    </div>
  );
}
