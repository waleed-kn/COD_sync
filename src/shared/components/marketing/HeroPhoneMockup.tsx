"use client";

import * as React from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  MessageCircle,
  Package,
  Send,
  TrendingUp,
  Truck,
} from "lucide-react";
import { EASE_OUT_EXPO } from "./motion-variants";

function AnimatedOrderCounter({ target }: { target: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView || prefersReduced) return;

    const controls = animate(0, target, {
      duration: 1.3,
      delay: 0.35,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [inView, target, prefersReduced]);

  const value = prefersReduced ? target : display;

  return (
    <span ref={ref} className="tnum">
      {value.toLocaleString("en-PK")}
    </span>
  );
}

const COURIER_ROWS = [
  { name: "TCS", count: "128", delta: "↑ 15%" },
  { name: "Leopards", count: "87", delta: "↑ 9%" },
  { name: "PostEx", count: "52", delta: "↑ 7%" },
] as const;

const WHATSAPP_ALERTS = [
  { id: 1, title: "WhatsApp Orders", subtitle: "Auto-captured" },
  { id: 2, title: "New Chat Captured", subtitle: "#CS87432 · PKR 2,780" },
] as const;

export function HeroPhoneMockup() {
  const prefersReduced = useReducedMotion();
  const stageRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: true, amount: 0.15 });

  // Desktop fine pointer check: disable 3D tilt & continuous float on touch/mobile
  const [isDesktopPointer, setIsDesktopPointer] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const update = () => setIsDesktopPointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const allowContinuousMotion = !prefersReduced && isDesktopPointer;

  // Elastic spring mouse-following 3D tilt (desktop only, zero React re-renders)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 20,
  });

  // Periodic subtle WhatsApp notification cycle
  const [alertIndex, setAlertIndex] = React.useState(0);
  React.useEffect(() => {
    if (prefersReduced) return;
    const interval = window.setInterval(() => {
      setAlertIndex((prev) => (prev + 1) % WHATSAPP_ALERTS.length);
    }, 5500);
    return () => window.clearInterval(interval);
  }, [prefersReduced]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!allowContinuousMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const currentAlert = WHATSAPP_ALERTS[alertIndex];

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto flex w-full max-w-[340px] flex-col items-center justify-center sm:max-w-[540px] md:max-w-[650px] lg:max-w-[600px] xl:max-w-[660px] 2xl:max-w-[700px]"
      style={{ perspective: 1200 }}
    >
      {/* Soft warm sage/sand organic halo behind phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-6 bottom-6 rounded-full bg-sand/50 blur-2xl"
      />

      {/* Editorial handwritten note + curved arrow (top-right, desktop 1024px+) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: -8 }}
        animate={inView ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.6, delay: 0.75, ease: EASE_OUT_EXPO }}
        className="pointer-events-none hidden lg:flex absolute right-8 -top-5 xl:right-14 z-20 flex-col items-end"
      >
        <p className="font-wordmark text-xs italic leading-snug text-text-muted text-right">
          Less manual work.
          <br />
          More growth.
        </p>
        <svg
          viewBox="0 0 46 28"
          fill="none"
          className="-mt-0.5 mr-8 h-6 w-11 text-text-muted/70"
        >
          <motion.path
            d="M42 4 C 28 5, 16 12, 6 23"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={inView ? { pathLength: 1 } : undefined}
            transition={{ duration: 0.7, delay: 0.85, ease: EASE_OUT_EXPO }}
          />
          <path
            d="M5 17 L6 23 L12 22"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      {/* Subtle decorative orbit connector curves (desktop 1024px+ only) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 480"
        fill="none"
        className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full"
      >
        <motion.path
          d="M 110 112 C 130 165, 162 186, 198 198"
          stroke="var(--sage)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
          strokeOpacity="0.65"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.85, delay: 0.5, ease: EASE_OUT_EXPO }}
        />
        <motion.path
          d="M 104 352 C 128 390, 162 394, 194 380"
          stroke="var(--sage)"
          strokeWidth="1.25"
          strokeOpacity="0.55"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.85, delay: 0.6, ease: EASE_OUT_EXPO }}
        />
        <motion.path
          d="M 442 360 C 468 386, 496 392, 524 374"
          stroke="var(--sage)"
          strokeWidth="1.25"
          strokeOpacity="0.55"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.85, delay: 0.65, ease: EASE_OUT_EXPO }}
        />
        <circle cx="152" cy="176" r="3" fill="var(--primary)" fillOpacity="0.45" />
        <circle cx="148" cy="384" r="2.5" fill="var(--sage)" fillOpacity="0.7" />
        <circle cx="484" cy="382" r="3" fill="var(--primary)" fillOpacity="0.45" />
      </svg>

      {/* Floating Card 1 (Top-Left, md+): WhatsApp Orders */}
      <motion.div
        initial={{ opacity: 0, x: -20, y: 8, scale: 0.96 }}
        animate={
          inView
            ? {
                opacity: 1,
                x: 0,
                scale: 1,
                y: allowContinuousMotion ? [0, -6, 0] : 0,
              }
            : undefined
        }
        transition={{
          opacity: { duration: 0.5, delay: 0.4, ease: EASE_OUT_EXPO },
          x: { duration: 0.5, delay: 0.4, ease: EASE_OUT_EXPO },
          scale: { type: "spring", stiffness: 260, damping: 20, delay: 0.4 },
          y: allowContinuousMotion
            ? { duration: 4.8, delay: 0.95, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0 },
        }}
        className="hidden md:flex absolute left-0 top-6 z-20 w-[164px] lg:w-[154px] xl:w-[174px] items-center gap-2.5 rounded-card border border-border bg-surface/95 p-2.5 shadow-[0_14px_32px_-14px_rgba(30,36,32,0.2)]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentAlert.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            >
              <p className="truncate text-[11px] font-semibold text-text">
                {currentAlert.title}
              </p>
              <p className="tnum flex items-center gap-1 truncate text-[10px] text-primary">
                <span>{currentAlert.subtitle}</span>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Floating Card 2 (Bottom-Left, md+): Total Orders + Animated Counter + Sparkline */}
      <motion.div
        initial={{ opacity: 0, x: -22, y: 14, scale: 0.96 }}
        animate={
          inView
            ? {
                opacity: 1,
                x: 0,
                scale: 1,
                y: allowContinuousMotion ? [0, 7, 0] : 0,
              }
            : undefined
        }
        transition={{
          opacity: { duration: 0.5, delay: 0.52, ease: EASE_OUT_EXPO },
          x: { duration: 0.5, delay: 0.52, ease: EASE_OUT_EXPO },
          scale: { type: "spring", stiffness: 250, damping: 20, delay: 0.52 },
          y: allowContinuousMotion
            ? { duration: 5.4, delay: 1.2, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0 },
        }}
        className="hidden md:block absolute left-1 bottom-12 z-20 w-[148px] lg:w-[140px] xl:w-[158px] rounded-card border border-border bg-surface/95 p-3 shadow-[0_14px_32px_-14px_rgba(30,36,32,0.2)]"
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-text-muted">
          <span className="inline-flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            Total Orders
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-lg font-semibold tracking-tight text-text">
            <AnimatedOrderCounter target={324} />
          </span>
          <span className="tnum text-[10px] font-medium text-primary">↑ 12%</span>
        </div>
        <svg
          viewBox="0 0 120 32"
          className="mt-1.5 h-7 w-full overflow-visible"
          aria-hidden="true"
        >
          <motion.path
            d="M2 26 C 18 24, 26 16, 42 18 C 58 20, 68 9, 84 13 C 98 16, 106 5, 118 3"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={inView ? { pathLength: 1 } : undefined}
            transition={{ duration: 1.1, delay: 0.65, ease: EASE_OUT_EXPO }}
          />
        </svg>
      </motion.div>

      {/* Center Angled Smartphone Mockup (compact height so entire hero fits 100% above the fold) */}
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.92,
          rotate: allowContinuousMotion ? -3 : 0,
          y: 22,
        }}
        animate={
          inView
            ? {
                opacity: 1,
                scale: 1,
                rotate: allowContinuousMotion ? 2.5 : 0,
                y: 0,
              }
            : undefined
        }
        transition={{
          type: "spring",
          stiffness: 180,
          damping: 22,
          delay: 0.16,
        }}
        style={allowContinuousMotion ? { rotateX, rotateY } : undefined}
        className="relative z-10 w-full max-w-[262px] sm:max-w-[274px] lg:max-w-[244px] xl:max-w-[264px] 2xl:max-w-[276px]"
      >
        <motion.div
          animate={allowContinuousMotion ? { y: [0, -6, 0] } : undefined}
          transition={
            allowContinuousMotion
              ? { duration: 5.8, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
          className="rounded-[32px] border-[6px] border-sidebar bg-surface p-2.5 shadow-[0_28px_64px_-22px_rgba(30,36,32,0.3)]"
        >
          {/* Status bar */}
          <div className="mb-1.5 flex items-center justify-between px-2 pt-0.5 text-[10px] font-medium text-text-muted">
            <span className="tnum">9:41</span>
            <span
              aria-hidden="true"
              className="h-3 w-14 rounded-full bg-sidebar"
            />
            <span className="tnum">5G</span>
          </div>

          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-border pb-2 px-1">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                <Package className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold leading-none text-text">
                  CODSync
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[9px] text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Online
                </p>
              </div>
            </div>
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[9px] font-medium text-primary">
              Auto-sync
            </span>
          </div>

          {/* Chat body */}
          <div className="space-y-2 py-2">
            {/* Incoming order chat bubble */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.45, delay: 0.42, ease: EASE_OUT_EXPO }}
              className="max-w-[90%] rounded-2xl rounded-tl-sm border border-border bg-bg p-2 text-[10px] leading-relaxed text-text"
            >
              <p className="font-semibold text-text">New order received</p>
              <p className="tnum text-text-muted">Order #CS87432 · PKR 2,780 (COD)</p>
              <p className="tnum text-text-muted">Tracking: #TRK123456</p>
            </motion.div>

            {/* Payment verified bubble with animated SVG checkmark */}
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : undefined}
              transition={{ duration: 0.45, delay: 0.68, ease: EASE_OUT_EXPO }}
              className="ml-auto max-w-[86%] rounded-2xl rounded-tr-sm border border-primary/20 bg-primary-soft p-2 text-[10px]"
            >
              <div className="flex items-center gap-1.5 font-semibold text-status-delivered-text">
                <span>Payment verified</span>
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-white">
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden="true">
                    <motion.path
                      d="M2.5 6.2L5 8.7L9.5 3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={inView ? { pathLength: 1 } : undefined}
                      transition={{ duration: 0.5, delay: 0.9, ease: EASE_OUT_EXPO }}
                    />
                  </svg>
                </span>
              </div>
              <p className="tnum mt-0.5 text-status-delivered-text/90">
                COD amount: PKR 2,780
              </p>
            </motion.div>

            {/* Order confirmed & delivery progress card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: 0.82, ease: EASE_OUT_EXPO }}
              className="rounded-card border border-border bg-surface p-2.5 shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold leading-tight text-text">
                      Order Confirmed
                    </p>
                    <p className="tnum text-[9px] text-text-muted">#CS87432</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-status-delivered-bg px-2 py-0.5 text-[9px] font-medium text-status-delivered-text">
                  Verified
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/70 pt-1.5 text-[10px]">
                <span className="truncate font-medium text-text">
                  Wireless Earbuds
                </span>
                <span className="tnum shrink-0 text-text-muted">x1 · PKR 2,780</span>
              </div>

              <div className="mt-0.5 flex items-center justify-between text-[9px] text-text-muted">
                <span className="tnum">#TRK123456</span>
                <span className="font-semibold text-text">TCS</span>
              </div>

              {/* Animated delivery progress bar */}
              <div className="mt-2 pt-0.5">
                <div className="relative flex items-center justify-between">
                  <div className="absolute left-2 right-2 top-1/2 h-[2px] -translate-y-1/2 bg-border" />
                  <motion.div
                    className="absolute left-2 right-2 top-1/2 h-[2px] -translate-y-1/2 origin-left bg-primary"
                    initial={{ scaleX: 0 }}
                    animate={inView ? { scaleX: 1 } : undefined}
                    transition={{ duration: 1.15, delay: 1.0, ease: EASE_OUT_EXPO }}
                  />
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      initial={{ scale: 0.6, opacity: 0.5 }}
                      animate={inView ? { scale: 1, opacity: 1 } : undefined}
                      transition={{
                        duration: 0.35,
                        delay: 1.0 + dot * 0.36,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="relative z-10 h-2 w-2 rounded-full border-[1.5px] border-surface bg-primary"
                    />
                  ))}
                </div>
                <div className="mt-1 flex items-center justify-between text-[8.5px] font-medium text-text-muted">
                  <span>Picked Up</span>
                  <span>In Transit</span>
                  <span className="text-primary">Delivered</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Composer bar */}
          <div className="flex items-center justify-between gap-2 rounded-full border border-border bg-bg/70 px-3 py-1">
            <span className="text-[10px] text-text-muted">Type a message...</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
              <Send className="h-2.5 w-2.5" strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Mobile-only compact 2-card summary strip (320px–767px) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, delay: 0.5, ease: EASE_OUT_EXPO }}
        className="mt-4 grid w-full max-w-[320px] grid-cols-2 gap-2.5 md:hidden"
      >
        <div className="flex min-w-0 items-center gap-2 rounded-card border border-border bg-surface p-2.5 shadow-card">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-text">
              WhatsApp
            </p>
            <p className="truncate text-[10px] text-primary">Auto-captured</p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2 rounded-card border border-border bg-surface p-2.5 shadow-card">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-text">
              Settled
            </p>
            <p className="tnum truncate text-[10px] font-medium text-primary">
              PKR 92,480
            </p>
          </div>
        </div>
      </motion.div>

      {/* Floating Card 3 (Top-Right, md+): Couriers */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: -8, scale: 0.96 }}
        animate={
          inView
            ? {
                opacity: 1,
                x: 0,
                scale: 1,
                y: allowContinuousMotion ? [0, -7, 0] : 0,
              }
            : undefined
        }
        transition={{
          opacity: { duration: 0.5, delay: 0.48, ease: EASE_OUT_EXPO },
          x: { duration: 0.5, delay: 0.48, ease: EASE_OUT_EXPO },
          scale: { type: "spring", stiffness: 250, damping: 20, delay: 0.48 },
          y: allowContinuousMotion
            ? { duration: 5.2, delay: 0.85, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0 },
        }}
        className="hidden md:block absolute right-0 top-12 z-20 w-[156px] lg:w-[146px] xl:w-[164px] rounded-card border border-border bg-surface/95 p-3 shadow-[0_14px_32px_-14px_rgba(30,36,32,0.2)]"
      >
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-text">
          <Truck className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span>Couriers</span>
        </div>
        <ul className="space-y-1.5">
          {COURIER_ROWS.map((c) => (
            <li
              key={c.name}
              className="flex items-center justify-between text-[11px]"
            >
              <div>
                <p className="font-medium leading-tight text-text">{c.name}</p>
                <p className="tnum text-[10px] text-text-muted">{c.count}</p>
              </div>
              <span className="tnum text-[10px] font-medium text-primary">
                {c.delta}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Floating Card 4 (Bottom-Right, md+): Settlement Verified */}
      <motion.div
        initial={{ opacity: 0, x: 18, y: 14, scale: 0.96 }}
        animate={
          inView
            ? {
                opacity: 1,
                x: 0,
                scale: 1,
                y: allowContinuousMotion ? [0, 6, 0] : 0,
              }
            : undefined
        }
        transition={{
          opacity: { duration: 0.5, delay: 0.65, ease: EASE_OUT_EXPO },
          x: { duration: 0.5, delay: 0.65, ease: EASE_OUT_EXPO },
          scale: { type: "spring", stiffness: 250, damping: 20, delay: 0.65 },
          y: allowContinuousMotion
            ? { duration: 4.6, delay: 1.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0 },
        }}
        className="hidden md:flex absolute right-0 bottom-8 z-20 w-[184px] lg:w-[176px] xl:w-[196px] items-center justify-between gap-1.5 rounded-card border border-border bg-surface/95 px-2.5 py-2.5 shadow-[0_14px_32px_-14px_rgba(30,36,32,0.2)]"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="whitespace-nowrap text-[11px] font-semibold text-text">
              Settlement Verified
            </p>
            <p className="tnum text-[10px] font-medium text-primary">
              PKR 92,480
            </p>
          </div>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted" strokeWidth={1.5} aria-hidden="true" />
      </motion.div>
    </div>
  );
}
