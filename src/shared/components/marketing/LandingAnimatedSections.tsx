"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { DashboardPreviewCard } from "@/shared/components/layout";
import { Card } from "@/shared/components/ui";
import type {
  BrandFeatureItem,
  FeatureIconKey,
  HowItWorksStep,
  PreviewOrderRow,
} from "@/shared/content/marketing";
import {
  cardHoverVariants,
  EASE_OUT_EXPO,
  fadeUpVariants,
  staggerContainerVariants,
  VIEWPORT_ONCE,
} from "./motion-variants";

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

export interface LandingAnimatedSectionsProps {
  steps: HowItWorksStep[];
  features: BrandFeatureItem[];
  previewOrders: PreviewOrderRow[];
}

export function LandingAnimatedSections({
  steps,
  features,
  previewOrders,
}: LandingAnimatedSectionsProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* How it works */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-20 py-14 sm:py-16"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeUpVariants}
          className="mb-8 max-w-xl"
        >
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight text-text"
          >
            How it works
          </h2>
          <p className="mt-1.5 text-sm text-text-muted">
            Three calm steps from customer message to verified courier payout.
          </p>
        </motion.div>

        <motion.ol
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={staggerContainerVariants}
          className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6"
        >
          {steps.map((item) => (
            <motion.li
              key={item.step}
              variants={fadeUpVariants}
              whileHover={prefersReduced ? undefined : "hover"}
              initial="rest"
            >
              <motion.div variants={cardHoverVariants} className="h-full">
                <Card className="h-full p-5 transition-shadow hover:shadow-[0_10px_28px_-16px_rgba(30,36,32,0.18)] sm:p-6">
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
              </motion.div>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      {/* Dashboard preview */}
      <section
        id="workspace-preview"
        aria-labelledby="workspace-preview-heading"
        className="scroll-mt-20 border-t border-border py-14 sm:py-20"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeUpVariants}
          className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary-soft/70 px-3 py-1 text-[11px] font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              Interactive Workspace Preview
            </span>
            <h2
              id="workspace-preview-heading"
              className="mt-3 font-wordmark text-2xl font-semibold tracking-tight text-text sm:text-3xl"
            >
              One calm workspace for your entire COD flow.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted sm:text-base">
              Track daily deliveries, pending amounts, and settlement matches at
              a glance — click any tab in the sidebar to explore.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
          <DashboardPreviewCard orders={previewOrders} />
        </motion.div>
      </section>

      {/* Features grid */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-20 border-t border-border py-14 sm:py-16"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeUpVariants}
          className="mb-8 max-w-xl"
        >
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
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={staggerContainerVariants}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.id}
              variants={fadeUpVariants}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            >
              <Card className="h-full p-5 transition-shadow hover:shadow-[0_10px_28px_-16px_rgba(30,36,32,0.18)] sm:p-6">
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
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
