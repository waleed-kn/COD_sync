"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./NavIcon";

export function PublicNav() {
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
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-text hover:text-text"
        >
          <BrandMark variant="light" />
          <span className="font-wordmark text-lg font-semibold tracking-tight text-text">
            CODSync
          </span>
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Public navigation"
          className="hidden sm:flex sm:items-center sm:gap-2"
        >
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center rounded-control px-3 text-sm font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
          >
            Pricing
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-control px-3 text-sm font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="ml-1 inline-flex h-10 items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
          >
            Get started
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-control text-text transition-colors hover:bg-surface cursor-pointer sm:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile collapsible menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-3 sm:hidden"
        >
          <div className="flex flex-col gap-1.5">
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center rounded-control px-3 text-sm font-medium text-text hover:bg-bg hover:text-text"
            >
              Pricing
            </Link>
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
              className="mt-1 flex h-11 items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover hover:text-white"
            >
              Get started
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
