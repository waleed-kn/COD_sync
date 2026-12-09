import Link from "next/link";
import { BrandMark } from "./NavIcon";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <BrandMark variant="light" />
            <span className="font-wordmark text-base font-semibold text-text">
              CODSync
            </span>
          </div>
          <p className="text-xs text-text-muted">
            Smarter Orders. Verified Payments. Built for Small Online Sellers in
            Pakistan.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-sm"
        >
          <Link
            href="/pricing"
            className="text-text-muted hover:text-text"
          >
            Pricing
          </Link>
          <Link
            href="/login"
            className="text-text-muted hover:text-text"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="font-medium text-primary hover:text-primary-hover"
          >
            Get started
          </Link>
        </nav>
      </div>
    </footer>
  );
}
