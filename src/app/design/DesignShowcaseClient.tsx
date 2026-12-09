"use client";

import * as React from "react";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  FileSpreadsheet,
  Image as ImageIcon,
  MessageSquareText,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  Button,
  Card,
  Dropzone,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  StatCard,
  StatusBadge,
  Stepper,
  Tabs,
  Textarea,
  Toast,
  type DropzoneFile,
} from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type {
  ColorGroup,
  DemoStatItem,
  StatusPillItem,
} from "@/shared/mock/design-tokens";
import type { SelectOption, StepItem } from "@/shared/components/ui";

interface DesignShowcaseClientProps {
  colorGroups: ColorGroup[];
  statusPills: StatusPillItem[];
  demoStats: DemoStatItem[];
  courierOptions: SelectOption[];
  reconcileSteps: StepItem[];
  sampleFile: DropzoneFile;
}

const STAT_ICONS: Record<string, React.ReactNode> = {
  total: <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  delivered: <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  returned: <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  cod: <Banknote className="h-[18px] w-[18px]" strokeWidth={1.5} />,
  unmatched: <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.5} />,
};

export function DesignShowcaseClient({
  colorGroups,
  statusPills,
  demoStats,
  courierOptions,
  reconcileSteps,
  sampleFile,
}: DesignShowcaseClientProps) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<DropzoneFile | null>(
    sampleFile
  );
  const [activeStep, setActiveStep] = React.useState(1);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [dismissedToasts, setDismissedToasts] = React.useState<string[]>([]);

  const dismissToast = (id: string) =>
    setDismissedToasts((prev) => [...prev, id]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-2 border-b border-border pb-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-sidebar text-sidebar-active-text">
            <Package className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="font-wordmark text-xl font-semibold tracking-tight text-text">
            CODSync
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Design System & Shared UI Kit
        </h1>
        <p className="text-sm text-text-muted">
          Temporary gallery of every design token and shared UI component in{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 text-xs border border-border">
            src/shared/components/ui/
          </code>
          . Press{" "}
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs font-medium text-text">
            Tab
          </kbd>{" "}
          to verify green focus rings.
        </p>
      </header>

      <div className="space-y-8">
        {/* 1. Color Tokens */}
        <Card
          header={
            <h2 id="colors-heading" className="text-base font-semibold text-text">
              Color Tokens
            </h2>
          }
        >
          <div className="space-y-6">
            {colorGroups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-muted">
                  {group.title}
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {group.swatches.map((swatch) => (
                    <div
                      key={swatch.token}
                      className="flex flex-col overflow-hidden rounded-control border border-border bg-bg/40"
                    >
                      <div
                        className={cn(
                          "h-12 w-full",
                          swatch.swatchClass,
                          swatch.bordered && "border-b border-border"
                        )}
                      />
                      <div className="p-2.5">
                        <p className="truncate text-xs font-medium text-text">
                          {swatch.name}
                        </p>
                        <p className="tnum text-xs text-text-muted">
                          {swatch.hex}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. Typography */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">
              Typography & Tabular Numbers
            </h2>
          }
        >
          <div className="divide-y divide-border">
            <div className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="font-wordmark text-2xl font-semibold text-text">
                CODSync
              </span>
              <span className="tnum text-xs text-text-muted">
                Wordmark · Fraunces · 24px / Semibold
              </span>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="text-2xl font-semibold text-text">
                Good morning, Muhammad Waleed
              </p>
              <span className="tnum text-xs text-text-muted">
                Page Title · Inter · 24px / Semibold
              </span>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="text-base font-semibold text-text">
                Courier Settlement Reconciliation
              </p>
              <span className="tnum text-xs text-text-muted">
                Section Title · Inter · 16px / Semibold
              </span>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="text-sm text-text">
                Manage COD orders and reconcile courier payments calmly.{" "}
                <a href="#colors-heading" className="underline">
                  Jump to colors
                </a>
              </p>
              <span className="tnum text-xs text-text-muted">
                Body · Inter · 14px / Regular
              </span>
            </div>
            <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="tnum text-xl font-semibold text-text">
                PKR 182,400 · #ORD-1048 · 0301 2345678
              </p>
              <span className="tnum text-xs text-text-muted">
                Tabular Numbers · .tnum
              </span>
            </div>
          </div>
        </Card>

        {/* 3. StatCards */}
        <section aria-labelledby="statcards-heading" className="space-y-3">
          <h2 id="statcards-heading" className="text-base font-semibold text-text">
            StatCard
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {demoStats.map((stat) => (
              <StatCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                tone={stat.tone}
                trend={stat.trend}
                icon={STAT_ICONS[stat.id]}
              />
            ))}
          </div>
        </section>

        {/* 4. Buttons */}
        <Card
          header={<h2 className="text-base font-semibold text-text">Button</h2>}
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2.5 text-xs font-medium text-text-muted">
                Variants (md)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<Plus className="h-[18px] w-[18px]" strokeWidth={1.5} />}
                >
                  Add Order
                </Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button
                  variant="destructive"
                  leftIcon={<Trash2 className="h-[18px] w-[18px]" strokeWidth={1.5} />}
                >
                  Delete
                </Button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-medium text-text-muted">
                Sizes & States
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg">Large Primary</Button>
                <Button variant="secondary" size="lg">
                  Large Secondary
                </Button>
                <Button loading>Saving Order</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </div>
        </Card>

        {/* 5. Form Controls */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">
              Input, Textarea & Select
            </h2>
          }
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="Customer Name"
              required
              placeholder="e.g. Ayesha Khan"
              defaultValue="Ali Raza"
              hint="Full name printed on the courier shipping label."
            />
            <Input
              label="Search Orders"
              placeholder="Search by order #, customer or phone..."
              leftIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
            />
            <Input
              label="Phone Number"
              required
              type="tel"
              defaultValue="0301"
              error="Enter a valid Pakistani mobile number (e.g. 0301 2345678)."
            />
            <Select
              label="Courier Partner"
              required
              options={courierOptions}
              defaultValue="tcs"
              hint="Used to format tracking numbers during settlement."
            />
            <Textarea
              label="Delivery Address"
              required
              defaultValue="House 12, Street 4, Phase 6, Hayatabad, Peshawar"
              hint="Include street, sector, and city."
              wrapperClassName="md:col-span-2"
            />
            <Textarea
              label="Notes (Error State)"
              placeholder="Optional delivery instructions..."
              error="Notes must be under 500 characters."
              wrapperClassName="md:col-span-2"
            />
          </div>
        </Card>

        {/* 6. StatusBadge */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">StatusBadge</h2>
          }
        >
          <div className="flex flex-wrap items-center gap-3">
            {statusPills.map((pill) => (
              <div
                key={pill.status}
                className="flex items-center gap-2.5 rounded-control border border-border bg-bg/50 px-3 py-2"
              >
                <StatusBadge status={pill.status} />
                <span className="tnum text-[11px] text-text-muted">
                  {pill.bgHex} / {pill.textHex}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* 7. Tabs & Stepper */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card
            header={<h2 className="text-base font-semibold text-text">Tabs</h2>}
          >
            <Tabs
              ariaLabel="Order capture method"
              defaultValue="paste"
              items={[
                {
                  id: "paste",
                  label: "Paste Chat",
                  icon: <MessageSquareText className="h-4 w-4" strokeWidth={1.5} />,
                  content: (
                    <p className="text-sm text-text-muted">
                      Paste a WhatsApp or Instagram message and let AI extract
                      the customer name, phone, address, and COD amount.
                    </p>
                  ),
                },
                {
                  id: "image",
                  label: "Upload Image",
                  icon: <ImageIcon className="h-4 w-4" strokeWidth={1.5} />,
                  disabled: true,
                  badge: "Soon",
                },
                {
                  id: "csv",
                  label: "CSV Import",
                  icon: <FileSpreadsheet className="h-4 w-4" strokeWidth={1.5} />,
                  content: (
                    <p className="text-sm text-text-muted">
                      Bulk-import up to 2,000 orders from a CSV spreadsheet.
                    </p>
                  ),
                },
              ]}
            />
          </Card>

          <Card
            header={
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-text">Stepper</h2>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
                    disabled={activeStep === 1}
                    className="h-8 px-2.5 text-xs sm:h-8"
                  >
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setActiveStep((s) => Math.min(reconcileSteps.length, s + 1))
                    }
                    disabled={activeStep === reconcileSteps.length}
                    className="h-8 px-2.5 text-xs sm:h-8"
                  >
                    Next
                  </Button>
                </div>
              </div>
            }
          >
            <Stepper steps={reconcileSteps} currentStep={activeStep} />
          </Card>
        </div>

        {/* 8. Dropzone (default/selected + error state) */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">Dropzone</h2>
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2.5 text-xs font-medium text-text-muted">
                Interactive (with selected file)
              </p>
              <Dropzone
                file={selectedFile}
                onFileSelect={(f) =>
                  setSelectedFile({ name: f.name, size: f.size })
                }
                onFileRemove={() => setSelectedFile(null)}
              />
            </div>

            <div>
              <p className="mb-2.5 text-xs font-medium text-text-muted">
                Error State
              </p>
              <Dropzone
                error="File exceeds the 2MB limit. Please split the CSV and try again."
              />
            </div>
          </div>
        </Card>

        {/* 9. Modal (Dialog on 640px+, Bottom Sheet below 640px) */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">
              Modal (Centered Dialog / Mobile Bottom Sheet)
            </h2>
          }
          footer={
            <p className="text-xs text-text-muted">
              Includes focus trap, ESC to close, and rgba(30, 36, 32, 0.45)
              backdrop.
            </p>
          }
        >
          <Button onClick={() => setModalOpen(true)}>Open Import Modal</Button>

          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Import Orders"
            description="Upload a CSV file or paste data to import your orders."
            footer={
              <>
                <Button
                  variant="secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => setModalOpen(false)}>
                  Upload & Continue
                </Button>
              </>
            }
          >
            <Dropzone
              file={selectedFile}
              onFileSelect={(f) =>
                setSelectedFile({ name: f.name, size: f.size })
              }
              onFileRemove={() => setSelectedFile(null)}
            />
          </Modal>
        </Card>

        {/* 10. Pagination */}
        <Card
          header={
            <h2 className="text-base font-semibold text-text">Pagination</h2>
          }
        >
          <Pagination
            currentPage={currentPage}
            totalItems={48}
            pageSize={8}
            onPageChange={setCurrentPage}
          />
        </Card>

        {/* 11. Skeleton, EmptyState & Toast */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card
            header={
              <h2 className="text-base font-semibold text-text">Skeleton</h2>
            }
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
              <Skeleton className="h-20 w-full" rounded="card" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" rounded="full" />
                <Skeleton className="h-6 w-24" rounded="full" />
              </div>
            </div>
          </Card>

          <EmptyState
            icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
            title="No orders yet"
            description="Add your first COD order manually, paste a WhatsApp chat, or import a CSV to get started."
            action={
              <Button
                leftIcon={<Plus className="h-[18px] w-[18px]" strokeWidth={1.5} />}
              >
                Add Order
              </Button>
            }
          />
        </div>

        {/* 12. Toast */}
        <Card
          header={
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-text">Toast</h2>
              {dismissedToasts.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => setDismissedToasts([])}
                  className="h-8 px-2.5 text-xs sm:h-8"
                >
                  Reset Toasts
                </Button>
              )}
            </div>
          }
        >
          <div className="flex flex-wrap gap-4">
            {!dismissedToasts.includes("success") && (
              <Toast
                variant="success"
                title="Order #ORD-1048 saved"
                description="Customer Ali Raza was linked automatically."
                onDismiss={() => dismissToast("success")}
              />
            )}
            {!dismissedToasts.includes("error") && (
              <Toast
                variant="error"
                title="CSV upload failed"
                description="Row 7: amount must be greater than 0."
                onDismiss={() => dismissToast("error")}
              />
            )}
            {!dismissedToasts.includes("info") && (
              <Toast
                variant="info"
                title="Reconciliation ready"
                description="42 matched rows are ready to mark as paid."
                onDismiss={() => dismissToast("info")}
              />
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
