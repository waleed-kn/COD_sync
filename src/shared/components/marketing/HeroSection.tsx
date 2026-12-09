"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Clock,
  CloudCheck,
  ShieldCheck,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { HeroPhoneMockup } from "./HeroPhoneMockup";
import {
  EASE_OUT_EXPO,
  SPRING_GENTLE,
  VIEWPORT_ONCE,
  wordRevealVariants,
} from "./motion-variants";

const HEADLINE_LINE_1 = ["Smarter", "Orders."];
const HEADLINE_LINE_2 = ["Verified", "Payments."];

const HERO_HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Automatic WhatsApp Order Capture",
    subtitle: "From WhatsApp to your dashboard",
  },
  {
    icon: ShieldCheck,
    title: "Verified COD Payments",
    subtitle: "COD & settlement tracking",
  },
  {
    icon: Truck,
    title: "Multi-Courier Tracking",
    subtitle: "All major couriers in one place",
  },
] as const;

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "Secure & Reliable" },
  { icon: Clock, label: "24/7 Support" },
  { icon: CloudCheck, label: "Zero Setup Hassle" },
  { icon: Star, label: "Loved by 1,000+ Sellers" },
] as const;

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgBlobY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const bgBlobYReverse = useTransform(scrollYProgress, [0, 1], [0, -28]);

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col justify-between overflow-x-clip bg-bg lg:min-h-[calc(100dvh-4rem)]"
    >
      {/* Subtle warm parallax shapes */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: bgBlobY }}
        className="pointer-events-none absolute -top-20 right-[-6%] h-[360px] w-[360px] rounded-full bg-sand/40 blur-3xl lg:h-[440px] lg:w-[440px]"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: bgBlobYReverse }}
        className="pointer-events-none absolute bottom-12 left-[-8%] h-[240px] w-[240px] rounded-full bg-primary-soft/45 blur-3xl"
      />

      {/* Main two-column hero vertically centered in viewport */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl 2xl:max-w-7xl flex-1 items-center px-4 pt-3 pb-8 sm:px-6 sm:pt-5 sm:pb-10 lg:px-8 lg:py-6">
        <div className="grid w-full grid-cols-1 items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-6 xl:gap-8">
          {/* Left column */}
          <div className="min-w-0 lg:col-span-5">
            {/* Pill badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-primary/15 bg-primary-soft/70 px-3 py-1 text-[11px] font-medium text-primary sm:px-3.5 sm:text-xs"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span className="truncate">
                Built for Small Online Sellers in Pakistan
              </span>
            </motion.div>

            {/* Editorial serif headline: always 2 crisp lines on sm+ */}
            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.08, delayChildren: 0.14 },
                },
              }}
              className="mt-4 font-wordmark text-[2rem] leading-[1.06] font-semibold tracking-tight text-text min-[375px]:text-[2.25rem] sm:text-5xl lg:text-[2.6rem] xl:text-[2.95rem] 2xl:text-[3.5rem]"
            >
              <span className="block sm:whitespace-nowrap">
                {HEADLINE_LINE_1.map((word) => (
                  <motion.span
                    key={word}
                    variants={wordRevealVariants}
                    className="mr-2.5 inline-block last:mr-0 sm:mr-3"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
              <span className="block sm:whitespace-nowrap">
                {HEADLINE_LINE_2.map((word, idx) => (
                  <motion.span
                    key={word}
                    variants={wordRevealVariants}
                    className={
                      idx === 0
                        ? "mr-2.5 inline-block text-primary sm:mr-3"
                        : "inline-block"
                    }
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38, ease: EASE_OUT_EXPO }}
              className="mt-4 max-w-lg text-sm leading-relaxed text-text-muted min-[375px]:text-base"
            >
              Turn WhatsApp chats into structured COD orders, track deliveries
              across couriers, and reconcile every settlement CSV without messy
              spreadsheets.
            </motion.p>

            {/* Elastic spring CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_GENTLE, delay: 0.48 }}
              className="mt-6 flex flex-col items-stretch gap-3 min-[390px]:flex-row min-[390px]:items-center"
            >
              <motion.div
                whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={SPRING_GENTLE}
              >
                <Link
                  href="/register"
                  className="group inline-flex h-11 w-full min-[390px]:w-auto items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white shadow-card transition-colors hover:bg-primary-hover hover:text-white whitespace-nowrap"
                >
                  <span>Get started free</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>

              <motion.div
                whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={SPRING_GENTLE}
              >
                <Link
                  href="/pricing"
                  className="inline-flex h-11 w-full min-[390px]:w-auto items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-medium text-text transition-colors hover:bg-bg hover:text-text whitespace-nowrap"
                >
                  See pricing
                </Link>
              </motion.div>
            </motion.div>

            {/* Three compact feature highlights */}
            <motion.ul
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.08, delayChildren: 0.6 },
                },
              }}
              className="mt-7 grid grid-cols-1 gap-3 border-t border-border/80 pt-5 sm:grid-cols-3 sm:gap-3.5"
            >
              {HERO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.li
                    key={item.title}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.45, ease: EASE_OUT_EXPO },
                      },
                    }}
                    className="flex items-start gap-2"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-control bg-primary-soft/80 text-primary">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold leading-snug text-text">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-snug text-text-muted">
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
          </div>

          {/* Right column: Animated phone mockup + 4 non-overlapping floating cards */}
          <div className="min-w-0 lg:col-span-7">
            <HeroPhoneMockup />
          </div>
        </div>
      </div>

      {/* Organic warm wave + trust strip pinned cleanly at the bottom of the hero */}
      <div className="relative z-10 mt-auto">
        {/* Subtle bottom-right forest green organic corner curve (desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          fill="none"
          className="pointer-events-none hidden lg:block absolute right-0 bottom-0 z-20 h-24 w-44"
        >
          <path
            d="M220 0 C 195 58, 130 96, 40 120 L220 120 Z"
            fill="var(--primary)"
            fillOpacity="0.92"
          />
        </svg>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="border-t border-border/80 bg-surface/85"
        >
          <div className="mx-auto flex max-w-6xl 2xl:max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 lg:pr-48">
            <div>
              <p className="text-xs font-semibold text-text">Trusted by</p>
              <p className="text-[11px] text-text-muted">
                Small businesses, big dreams.
              </p>
            </div>

            <ul className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-6">
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.label}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
