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
import { ORDER_STATUS_LIST, type MockOrder } from "@/shared/mock/orders";
import { DeleteOrderModal } from "./DeleteOrderModal";
import {
  ImportOrdersModal,
  type ImportActionState,
} from "./ImportOrdersModal";
import { ActiveFilterChips, OrdersFilterButton } from "./OrdersFilters";
import { OrdersMobileList } from "./OrdersMobileList";
import { OrdersSkeleton } from "./OrdersSkeleton";
import { OrdersTable } from "./OrdersTable";

const PAGE_SIZE = 8;

export interface OrdersViewProps {
  initialOrders: MockOrder[];
  sampleCsv: string;
  importAction: (
    prevState: ImportActionState,
    formData: FormData
  ) => Promise<ImportActionState>;
  isLoading?: boolean;
}

export function OrdersView({
  initialOrders,
  sampleCsv,
  importAction,
  isLoading = false,
}: OrdersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [orders, setOrders] = React.useState<MockOrder[]>(initialOrders);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [orderToDelete, setOrderToDelete] = React.useState<MockOrder | null>(
    null
  );
  const [importOpen, setImportOpen] = React.useState(false);
  const [toast, setToast] = React.useState<{
    title: string;
    description?: string;
  } | null>(null);

  // Read filter & pagination state from URL
  const urlQuery = searchParams.get("q") ?? "";
  const urlStatusRaw = searchParams.get("status") ?? "";
  const urlCourier = searchParams.get("courier") ?? "";
  const urlPageRaw = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const currentPage = Number.isNaN(urlPageRaw) || urlPageRaw < 1 ? 1 : urlPageRaw;

  const selectedStatuses = React.useMemo(() => {
    if (!urlStatusRaw) return [];
    const validSet = new Set<string>(ORDER_STATUS_LIST);
    return urlStatusRaw
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is MockOrder["status"] => validSet.has(s));
  }, [urlStatusRaw]);

  const updateUrlParams = React.useCallback(
    (updates: {
      q?: string;
      statuses?: Array<MockOrder["status"]>;
      courier?: string;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.q !== undefined) {
        if (updates.q.trim()) {
          params.set("q", updates.q);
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

  // Filter orders against URL state
  const filteredOrders = React.useMemo(() => {
    const q = urlQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (q) {
        const matchesQuery =
          order.orderNo.toLowerCase().includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.phone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")) ||
          order.product.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (
        selectedStatuses.length > 0 &&
        !selectedStatuses.includes(order.status)
      ) {
        return false;
      }

      if (urlCourier && order.courier !== urlCourier) {
        return false;
      }

      return true;
    });
  }, [orders, selectedStatuses, urlCourier, urlQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasActiveFilters =
    Boolean(urlQuery.trim()) ||
    selectedStatuses.length > 0 ||
    Boolean(urlCourier);

  const handleToggleStatus = (status: MockOrder["status"]) => {
    const next = selectedStatuses.includes(status)
      ? selectedStatuses.filter((s) => s !== status)
      : [...selectedStatuses, status];
    updateUrlParams({ statuses: next, page: 1 });
  };

  const handleClearAll = () => {
    updateUrlParams({ q: "", statuses: [], courier: "", page: 1 });
  };

  const handleToggleSelectAll = () => {
    const pageIds = paginatedOrders.map((o) => o.id);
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

  const handleChangeStatus = (
    orderId: string,
    nextStatus: MockOrder["status"]
  ) => {
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (target) {
      setToast({
        title: `${target.orderNo} updated to ${nextStatus}`,
        description: `${target.customerName} · ${target.product}`,
      });
    }
  };

  const handleConfirmDelete = (order: MockOrder) => {
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    setSelectedIds((prev) => prev.filter((id) => id !== order.id));
    setOrderToDelete(null);
    setToast({
      title: `${order.orderNo} deleted`,
      description: `${order.customerName} was removed from your orders.`,
    });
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

        {/* Search + Filter + Desktop Add Order */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <Input
              type="search"
              aria-label="Search orders"
              placeholder="Search by order #, customer or phone..."
              value={urlQuery}
              onChange={(e) =>
                updateUrlParams({ q: e.target.value, page: 1 })
              }
              leftIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
              wrapperClassName="flex-1 sm:w-64 lg:w-72"
            />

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
        onRemoveQuery={() => updateUrlParams({ q: "", page: 1 })}
        onRemoveStatus={handleToggleStatus}
        onRemoveCourier={() => updateUrlParams({ courier: "", page: 1 })}
        onClearAll={handleClearAll}
      />

      {/* Toast feedback */}
      {toast && (
        <div className="flex justify-end">
          <Toast
            variant="success"
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      {/* Orders list / Empty / No results */}
      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders yet"
          description="Add your first COD order manually, paste a WhatsApp chat, or import a CSV."
          action={
            <Link
              href="/orders/new"
              className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover hover:text-white"
            >
              <Plus className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span>Add Order</span>
            </Link>
          }
        />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-5 w-5" strokeWidth={1.5} />}
          title="No orders match this filter"
          description="Try adjusting your search query, status checkboxes, or courier filter."
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={handleClearAll}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop table inside its own Card */}
          <Card className="hidden md:block" padded={false}>
            <OrdersTable
              orders={paginatedOrders}
              selectedIds={selectedIds}
              onToggleSelectAll={handleToggleSelectAll}
              onToggleSelectOne={handleToggleSelectOne}
              onChangeStatus={handleChangeStatus}
              onRequestDelete={setOrderToDelete}
            />
            <div className="border-t border-border px-5 py-3.5">
              <Pagination
                currentPage={safePage}
                totalItems={filteredOrders.length}
                pageSize={PAGE_SIZE}
                onPageChange={(page) => updateUrlParams({ page })}
                itemLabel="orders"
              />
            </div>
          </Card>

          {/* Mobile stacked cards + footer pagination */}
          <div className="space-y-4 md:hidden">
            <OrdersMobileList
              orders={paginatedOrders}
              onChangeStatus={handleChangeStatus}
              onRequestDelete={setOrderToDelete}
            />
            <Card className="p-4">
              <Pagination
                currentPage={safePage}
                totalItems={filteredOrders.length}
                pageSize={PAGE_SIZE}
                onPageChange={(page) => updateUrlParams({ page })}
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
