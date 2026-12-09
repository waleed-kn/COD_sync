import Link from "next/link";
import { Check, Info } from "lucide-react";
import { getCurrentUser } from "@/modules/auth";
import { Card } from "@/shared/components/ui";
import { PRICING_PLANS } from "@/shared/content/marketing";
import { cn } from "@/shared/lib/cn";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const isLoggedIn = Boolean(user);
  const ctaHref = isLoggedIn ? "/dashboard" : "/register";
  const ctaText = isLoggedIn ? "Go to dashboard" : "Get started";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
          Start free and upgrade only when your monthly COD volume grows.
        </p>

        <div
          role="note"
          className="mt-5 inline-flex items-start gap-2 rounded-card border border-border bg-surface px-4 py-2.5 text-left text-xs font-medium text-text-muted shadow-card sm:items-center sm:rounded-full sm:text-center"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-primary sm:mt-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>
            Demo pricing for the university project. Prices are illustrative, no
            real billing, and plan limits are not enforced.
          </span>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
        {PRICING_PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={cn(
              "flex flex-col justify-between p-6",
              plan.highlighted && "border-2 border-primary bg-surface"
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-text">
                  {plan.name}
                </h2>
                {plan.badge && (
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary">
                    {plan.badge}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="tnum text-3xl font-semibold tracking-tight text-text">
                  {plan.pricePkr}
                </span>
                <span className="text-xs text-text-muted">/ {plan.period}</span>
              </div>

              <p className="mt-2.5 text-sm text-text-muted">
                {plan.description}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-text">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={ctaHref}
              className={cn(
                "mt-8 inline-flex h-11 sm:h-10 w-full items-center justify-center rounded-control px-4 text-sm font-medium transition-colors",
                plan.highlighted
                  ? "bg-primary text-white hover:bg-primary-hover hover:text-white"
                  : "border border-border bg-surface text-text hover:bg-bg hover:text-text"
              )}
            >
              {ctaText}
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
