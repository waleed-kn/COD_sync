"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  Phone,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  Pagination,
} from "@/shared/components/ui";
import { formatPkShortDate, formatPkr } from "@/shared/lib/format";
import type { CustomerDirectoryItem } from "../service";

export interface CustomersViewProps {
  customers: CustomerDirectoryItem[];
  total: number;
  page: number;
  pageSize: number;
  initialQuery: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CU";
}

function formatPhoneReadable(phone: string): string {
  if (/^92\d{10}$/.test(phone)) {
    return `0${phone.slice(2, 5)}-${phone.slice(5)}`;
  }
  return phone;
}

export function CustomersView({
  customers,
  total,
  page,
  pageSize,
  initialQuery,
}: CustomersViewProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = React.useState(initialQuery);
  const [isPending, startTransition] = React.useTransition();

  const navigateWithParams = React.useCallback(
    (nextQuery: string, nextPage: number) => {
      const params = new URLSearchParams();
      const trimmed = nextQuery.trim();
      if (trimmed) params.set("q", trimmed);
      if (nextPage > 1) params.set("page", String(nextPage));
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `/customers?${qs}` : "/customers");
      });
    },
    [router]
  );

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateWithParams(searchValue, 1);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    navigateWithParams("", 1);
  };

  const hasSearch = Boolean(initialQuery.trim());

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            Customers
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            View repeat buyers, total COD spend, and high return-risk customers.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full items-center gap-2 md:w-auto"
          role="search"
        >
          <div className="relative flex-1 md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-faint"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search by name or phone..."
              aria-label="Search customers"
              className="h-11 sm:h-10 w-full rounded-control border border-border bg-surface pl-9 pr-8 text-sm text-text placeholder:text-text-faint transition-colors focus:border-primary focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <Button type="submit" variant="secondary" loading={isPending}>
            Search
          </Button>
        </form>
      </div>

      {/* Empty states */}
      {customers.length === 0 ? (
        <Card>
          {hasSearch ? (
            <EmptyState
              icon={<Search className="h-5 w-5" strokeWidth={1.5} />}
              title="No matching customers"
              description={`No customers matched "${initialQuery}". Try a different name or phone number.`}
              action={
                <Button variant="secondary" onClick={handleClearSearch}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Users className="h-5 w-5" strokeWidth={1.5} />}
              title="No customers yet"
              description="Customers are created automatically when you add, import, or capture COD orders."
              action={
                <Link
                  href="/orders/new"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Add Order
                </Link>
              }
            />
          )}
        </Card>
      ) : (
        <>
          {/* Desktop table (md+) */}
          <Card padded={false} className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-bg/50 text-[11px] font-medium uppercase tracking-wider text-text-muted">
                    <th className="py-3 pl-5 pr-3">Customer</th>
                    <th className="px-3 py-3">Phone</th>
                    <th className="px-3 py-3 text-right">Orders</th>
                    <th className="px-3 py-3 text-right">Delivered</th>
                    <th className="px-3 py-3 text-right">Returned</th>
                    <th className="px-3 py-3 text-right">Total COD</th>
                    <th className="px-3 py-3">Last Order</th>
                    <th className="py-3 pl-3 pr-5 text-right">History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition-colors hover:bg-bg/45"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-medium text-primary"
                            aria-hidden="true"
                          >
                            {getInitials(customer.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">
                              {customer.name}
                            </p>
                            {customer.isRepeatReturn && (
                              <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-status-returned-bg px-2 py-0.5 text-[11px] font-medium text-status-returned-text">
                                <AlertTriangle
                                  className="h-3 w-3"
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                                Repeat return
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="tnum px-3 py-3.5 text-text-muted whitespace-nowrap">
                        {formatPhoneReadable(customer.phone)}
                      </td>

                      <td className="tnum px-3 py-3.5 text-right font-medium text-text">
                        {customer.totalOrders}
                      </td>

                      <td className="tnum px-3 py-3.5 text-right text-status-delivered-text">
                        {customer.deliveredOrders}
                      </td>

                      <td className="tnum px-3 py-3.5 text-right">
                        <span
                          className={
                            customer.returnedOrders > 0
                              ? "font-medium text-status-returned-text"
                              : "text-text-faint"
                          }
                        >
                          {customer.returnedOrders}
                        </span>
                      </td>

                      <td className="tnum px-3 py-3.5 text-right font-medium text-text whitespace-nowrap">
                        {formatPkr(customer.totalCodPkr)}
                      </td>

                      <td className="tnum px-3 py-3.5 text-text-muted whitespace-nowrap">
                        {customer.lastOrderAt
                          ? formatPkShortDate(new Date(customer.lastOrderAt))
                          : "—"}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <Link
                          href={`/orders?q=${encodeURIComponent(customer.phone)}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
                        >
                          View orders
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards (< md) */}
          <div className="space-y-3 md:hidden">
            {customers.map((customer) => (
              <Card key={customer.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-medium text-primary"
                      aria-hidden="true"
                    >
                      {getInitials(customer.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {customer.name}
                      </p>
                      <p className="tnum flex items-center gap-1 text-xs text-text-muted">
                        <Phone className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                        {formatPhoneReadable(customer.phone)}
                      </p>
                    </div>
                  </div>

                  {customer.isRepeatReturn && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-status-returned-bg px-2 py-0.5 text-[11px] font-medium text-status-returned-text">
                      <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                      Repeat return
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-control bg-bg/60 p-2.5 text-center">
                  <div>
                    <p className="text-[11px] text-text-muted">Orders</p>
                    <p className="tnum text-sm font-semibold text-text">
                      {customer.totalOrders}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-muted">Delivered</p>
                    <p className="tnum text-sm font-semibold text-status-delivered-text">
                      {customer.deliveredOrders}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-muted">Returned</p>
                    <p
                      className={`tnum text-sm font-semibold ${
                        customer.returnedOrders > 0
                          ? "text-status-returned-text"
                          : "text-text-faint"
                      }`}
                    >
                      {customer.returnedOrders}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <div>
                    <span className="text-text-muted">Total COD: </span>
                    <span className="tnum font-semibold text-text">
                      {formatPkr(customer.totalCodPkr)}
                    </span>
                  </div>

                  <Link
                    href={`/orders?q=${encodeURIComponent(customer.phone)}`}
                    className="inline-flex min-h-[36px] items-center gap-1 font-medium text-primary hover:text-primary-hover"
                  >
                    View orders
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={page}
            pageSize={pageSize}
            totalItems={total}
            itemLabel="customers"
            onPageChange={(nextPage) =>
              navigateWithParams(initialQuery, nextPage)
            }
          />
        </>
      )}
    </section>
  );
}
