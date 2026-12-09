"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { EASE_OUT_EXPO, SPRING_GENTLE } from "@/shared/components/marketing/motion-variants";
import { BrandMark } from "./NavIcon";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#workspace-preview", label: "About" },
] as const;

export interface PublicNavProps {
  isAuthenticated?: boolean;
}

export function PublicNav({ isAuthenticated = false }: PublicNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur-[2px]">
      <div className="mx-auto flex h-16 max-w-6xl 2xl:max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo fades and slides into position */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-text hover:text-text"
          >
            <BrandMark variant="light" />
            <span className="font-wordmark text-lg font-semibold tracking-tight text-text">
              CODSync
            </span>
          </Link>
        </motion.div>

        {/* Center nav links with staggered entrance & animated underline */}
        <motion.nav
          aria-label="Public navigation"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.06, delayChildren: 0.08 },
            },
          }}
          className="hidden md:flex md:items-center md:gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/pricing"
                  ? pathname === "/pricing"
                  : false;

            return (
              <motion.div
                key={item.label}
                variants={{
                  hidden: { opacity: 0, y: -8 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: EASE_OUT_EXPO },
                  },
                }}
              >
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative inline-flex h-10 items-center px-3.5 text-sm font-medium transition-colors",
                    isActive
                      ? "text-text hover:text-text"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1.5 left-3.5 right-3.5 h-[2px] origin-left rounded-full bg-primary transition-transform duration-200",
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              </motion.div>
            );
          })}
        </motion.nav>

        {/* Right auth actions */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="hidden md:flex md:items-center md:gap-2"
        >
          {isAuthenticated ? (
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_GENTLE}
            >
              <Link
                href="/dashboard"
                className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-white shadow-card transition-colors hover:bg-primary-hover hover:text-white"
              >
                <span>Dashboard</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-full px-3.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
              >
                Log in
              </Link>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_GENTLE}
              >
                <Link
                  href="/register"
                  className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-white shadow-card transition-colors hover:bg-primary-hover hover:text-white"
                >
                  <span>Get started</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            </>
          )}
        </motion.div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-control text-text transition-colors hover:bg-surface cursor-pointer md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile collapsible menu */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            key="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center rounded-control px-3 text-sm font-medium text-text hover:bg-bg hover:text-text"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-1.5 border-t border-border" />
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover hover:text-white"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center rounded-control px-3 text-sm font-medium text-text hover:bg-bg hover:text-text"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="mt-1 flex h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover hover:text-white"
                  >
                    <span>Get started</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
