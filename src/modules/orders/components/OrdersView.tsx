"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Package, Plus, Search, SearchX, Upload } from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Pagination,
  Toast,
} from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";
import type { OrderStatusValue } from "../schemas";
import { DeleteOrderModal } from "./DeleteOrderModal";
import {
  ImportOrdersModal,
  type ImportActionState,
} from "./ImportOrdersModal";
import { ActiveFilterChips, OrdersFilterButton } from "./OrdersFilters";
import { OrdersMobileList } from "./OrdersMobileList";
import { OrdersSkeleton } from "./OrdersSkeleton";
import { OrdersTable } from "./OrdersTable";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
  type OrderRowItem,
} from "./types";

export interface OrdersViewProps {
  orders: OrderRowItem[];
  total: number;
  page: number;
  pageSize: number;
  sampleCsv: string;
  importAction: (
    prevState: ImportActionState,
    formData: FormData
  ) => Promise<ImportActionState>;
  changeStatusAction: (
    id: string,
    status: OrderStatusValue
  ) => Promise<Result<{ status: OrderStatusValue }>>;
  deleteOrderAction: (id: string) => Promise<Result<{ id: string }>>;
  isLoading?: boolean;
}

const VALID_STATUS_SET = new Set<string>(
  ORDER_STATUS_OPTIONS.map((opt) => opt.value)
);

export function OrdersView({
  orders,
  total,
  page,
  pageSize,
  sampleCsv,
  importAction,
  changeStatusAction,
  deleteOrderAction,
  isLoading = false,
}: OrdersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [orderToDelete, setOrderToDelete] = React.useState<OrderRowItem | null>(
    null
  );
  const [importOpen, setImportOpen] = React.useState(false);
  const [toast, setToast] = React.useState<{
    variant: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);

  // Read filter state from URL
  const urlQuery = searchParams.get("q") ?? "";
  const urlStatusRaw = searchParams.get("status") ?? "";
  const urlCourier = searchParams.get("courier") ?? "";

  const [searchInput, setSearchInput] = React.useState(urlQuery);

  const selectedStatuses = React.useMemo(() => {
    if (!urlStatusRaw) return [];
    return urlStatusRaw
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter((s): s is OrderStatusValue => VALID_STATUS_SET.has(s));
  }, [urlStatusRaw]);

  const updateUrlParams = React.useCallback(
    (updates: {
      q?: string;
      statuses?: OrderStatusValue[];
      courier?: string;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.q !== undefined) {
        if (updates.q.trim()) {
          params.set("q", updates.q.trim());
        } else {
          params.delete("q");
        }
      }

      if (updates.statuses !== undefined) {
        if (updates.statuses.length > 0) {
          params.set("status", updates.statuses.join(","));
        } else {
          params.delete("status");
        }
      }

      if (updates.courier !== undefined) {
        if (updates.courier) {
          params.set("courier", updates.courier);
        } else {
          params.delete("courier");
        }
      }

      if (updates.page !== undefined) {
        if (updates.page > 1) {
          params.set("page", String(updates.page));
        } else {
          params.delete("page");
        }
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const hasActiveFilters =
    Boolean(urlQuery.trim()) ||
    selectedStatuses.length > 0 ||
    Boolean(urlCourier);

  const handleToggleStatus = (status: OrderStatusValue) => {
    const next = selectedStatuses.includes(status)
      ? selectedStatuses.filter((s) => s !== status)
      : [...selectedStatuses, status];
    updateUrlParams({ statuses: next, page: 1 });
  };

  const handleClearAll = () => {
    setSearchInput("");
    updateUrlParams({ q: "", statuses: [], courier: "", page: 1 });
  };

  const handleToggleSelectAll = () => {
    const pageIds = orders.map((o) => o.id);
    const allOnPageSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleChangeStatus = async (
    orderId: string,
    nextStatus: OrderStatusValue
  ) => {
    const target = orders.find((o) => o.id === orderId);
    const res = await changeStatusAction(orderId, nextStatus);
    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not update status",
        description: res.error,
      });
      return;
    }

    if (target) {
      setToast({
        variant: "success",
        title: `${target.orderNo} updated to ${ORDER_STATUS_LABELS[nextStatus]}`,
        description: `${target.customerName} · ${target.product}`,
      });
    }
    router.refresh();
  };

  const handleConfirmDelete = async (order: OrderRowItem) => {
    setOrderToDelete(null);
    const res = await deleteOrderAction(order.id);
    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not delete order",
        description: res.error,
      });
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => id !== order.id));
    setToast({
      variant: "success",
      title: `${order.orderNo} deleted`,
      description: `${order.customerName} was removed from your orders.`,
    });
    router.refresh();
  };

  if (isLoading) {
    return <OrdersSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-text">
              Orders
            </h1>
            <p className="mt-0.5 text-sm text-text-muted">
              Manage and track all your customer orders.
            </p>
          </div>

          {/* Mobile Import + Add Order buttons on same row as title */}
          <div className="flex shrink-0 items-center gap-2 sm:hidden">
            <Button
              variant="secondary"
              onClick={() => setImportOpen(true)}
              aria-label="Import orders CSV"
              className="px-3"
              leftIcon={<Upload className="h-4 w-4" strokeWidth={1.5} />}
            >
              Import
            </Button>
            <Link
              href="/orders/new"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-control bg-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
            >
              <Plus className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span>Add</span>
            </Link>
          </div>
        </div>

        {/* Search + Filter + Desktop Import & Add Order */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <form
              className="flex-1 sm:w-64 lg:w-72"
              onSubmit={(e) => {
                e.preventDefault();
                updateUrlParams({ q: searchInput, page: 1 });
              }}
            >
              <Input
                type="search"
                aria-label="Search orders"
                placeholder="Search by order #, customer or phone..."
                value={searchInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchInput(val);
                  if (val === "") {
                    updateUrlParams({ q: "", page: 1 });
                  }
                }}
                leftIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
              />
            </form>

            <OrdersFilterButton
              selectedStatuses={selectedStatuses}
              selectedCourier={urlCourier}
              onToggleStatus={handleToggleStatus}
              onCourierChange={(courier) =>
                updateUrlParams({ courier, page: 1 })
              }
              onClearAll={handleClearAll}
            />
          </div>

          <Button
            variant="secondary"
            onClick={() => setImportOpen(true)}
            leftIcon={<Upload className="h-4 w-4" strokeWidth={1.5} />}
            className="hidden sm:inline-flex"
          >
            Import
          </Button>

          <Link
            href="/orders/new"
            className="hidden sm:inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            <span>Add Order</span>
          </Link>
        </div>
      </div>

      {/* Active filter chips */}
      <ActiveFilterChips
        query={urlQuery}
        selectedStatuses={selectedStatuses}
        selectedCourier={urlCourier}
        onRemoveQuery={() => {
          setSearchInput("");
          updateUrlParams({ q: "", page: 1 });
        }}
        onRemoveStatus={handleToggleStatus}
        onRemoveCourier={() => updateUrlParams({ courier: "", page: 1 })}
        onClearAll={handleClearAll}
      />

      {/* Toast feedback */}
      {toast && (
        <div className="flex justify-end">
          <Toast
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      {/* Orders list / Empty / No results */}
      {total === 0 && !hasActiveFilters ? (
        <EmptyState
          icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders yet"
          description="Add your first COD order manually, paste a WhatsApp chat, or import a CSV."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button
                variant="secondary"
                onClick={() => setImportOpen(true)}
                leftIcon={<Upload className="h-4 w-4" strokeWidth={1.5} />}
              >
                Import CSV
              </Button>
              <Link
                href="/orders/new"
                className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
              >
                <Plus className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
                <span>Add Order</span>
              </Link>
            </div>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders match this filter"
          description="Try adjusting your search query, status checkboxes, or courier filter."
          action={
            <Button variant="secondary" onClick={handleClearAll}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table inside its own Card */}
          <Card className="hidden md:block" padded={false}>
            <OrdersTable
              orders={orders}
              selectedIds={selectedIds}
              onToggleSelectAll={handleToggleSelectAll}
              onToggleSelectOne={handleToggleSelectOne}
              onChangeStatus={handleChangeStatus}
              onRequestDelete={setOrderToDelete}
            />
            <div className="border-t border-border px-5 py-3.5">
              <Pagination
                currentPage={page}
                totalItems={total}
                pageSize={pageSize}
                onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
                itemLabel="orders"
              />
            </div>
          </Card>

          {/* Mobile stacked cards + footer pagination */}
          <div className="space-y-4 md:hidden">
            <OrdersMobileList
              orders={orders}
              onChangeStatus={handleChangeStatus}
              onRequestDelete={setOrderToDelete}
            />
            <Card className="p-4">
              <Pagination
                currentPage={page}
                totalItems={total}
                pageSize={pageSize}
                onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
                itemLabel="orders"
              />
            </Card>
          </div>
        </>
      )}

      {/* Delete confirmation modal */}
      <DeleteOrderModal
        order={orderToDelete}
        onClose={() => setOrderToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Import Orders CSV modal */}
      <ImportOrdersModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        sampleCsv={sampleCsv}
        importAction={importAction}
        onImportComplete={(res) => {
          setToast({
            variant: "success",
            title: `${res.imported} orders imported`,
            description:
              res.failed.length > 0
                ? `${res.failed.length} rows failed validation.`
                : "All rows imported cleanly.",
          });
        }}
      />
    </div>
  );
}
