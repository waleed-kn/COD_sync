import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { DashboardPreviewCard } from "@/shared/components/layout";
import { Card } from "@/shared/components/ui";
import {
  BRAND_FEATURES,
  HOW_IT_WORKS_STEPS,
  PREVIEW_ORDERS,
  type FeatureIconKey,
} from "@/shared/mock/marketing";

function FeatureIcon({ type }: { type: FeatureIconKey }) {
  const cls = "h-[18px] w-[18px] text-primary";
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

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted">
            Built for Small Online Sellers in Pakistan
          </span>
          <h1 className="mt-5 font-wordmark text-3xl font-semibold tracking-tight text-text sm:text-5xl">
            Smarter Orders. Verified Payments.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-text-muted sm:text-lg">
            Turn WhatsApp chats into structured COD orders, track deliveries
            across couriers, and reconcile every settlement CSV without messy
            spreadsheets.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className="inline-flex h-12 sm:h-11 items-center justify-center gap-2 rounded-control bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
            >
              <span>Get started free</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-12 sm:h-11 items-center justify-center rounded-control border border-border bg-surface px-6 text-sm font-medium text-text transition-colors hover:bg-bg hover:text-text"
            >
              See pricing
            </Link>
          </div>
        </div>

        {/* CSS-only stylized dashboard preview */}
        <div className="mt-12 sm:mt-14">
          <DashboardPreviewCard orders={PREVIEW_ORDERS} />
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="mb-8 max-w-xl">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight text-text"
          >
            How it works
          </h2>
          <p className="mt-1.5 text-sm text-text-muted">
            Three calm steps from customer message to verified courier payout.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li key={item.step}>
              <Card className="h-full p-5 sm:p-6">
                <span className="tnum inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-text">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                  {item.description}
                </p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      {/* Features grid */}
      <section
        aria-labelledby="features-heading"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="mb-8 max-w-xl">
          <h2
            id="features-heading"
            className="text-2xl font-semibold tracking-tight text-text"
          >
            Everything a COD store needs
          </h2>
          <p className="mt-1.5 text-sm text-text-muted">
            Focused tools for daily order capture and payment verification —
            nothing cluttered.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
          {BRAND_FEATURES.map((feature) => (
            <Card key={feature.id} className="p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-soft">
                <FeatureIcon type={feature.icon} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-text">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
