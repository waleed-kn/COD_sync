"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import {
  Button,
  Card,
  Input,
  Textarea,
  Toast,
} from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";

export interface OrderFormInitialValues {
  customerName: string;
  phone: string;
  address: string;
  product: string;
  quantity: string;
  totalAmount: string;
  courierName: string;
  trackingNumber: string;
}

export interface OrderFormProps {
  mode: "create" | "edit";
  orderNo?: string;
  backHref: string;
  initialValues?: Partial<OrderFormInitialValues>;
  onSubmitAction: (input: unknown) => Promise<Result<{ id: string }>>;
}

const EMPTY_VALUES: OrderFormInitialValues = {
  customerName: "",
  phone: "",
  address: "",
  product: "",
  quantity: "1",
  totalAmount: "",
  courierName: "",
  trackingNumber: "",
};

export function OrderForm({
  mode,
  orderNo,
  backHref,
  initialValues,
  onSubmitAction,
}: OrderFormProps) {
  const router = useRouter();
  const [values, setValues] = React.useState<OrderFormInitialValues>({
    ...EMPTY_VALUES,
    ...initialValues,
  });
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleChange = (
    field: keyof OrderFormInitialValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    const res = await onSubmitAction({
      customerName: values.customerName,
      phone: values.phone,
      address: values.address,
      product: values.product,
      quantity: values.quantity,
      totalAmount: values.totalAmount,
      courierName: values.courierName || undefined,
      trackingNumber: values.trackingNumber || undefined,
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      if (res.fieldErrors) {
        const flat: Record<string, string> = {};
        for (const [key, messages] of Object.entries(res.fieldErrors)) {
          if (messages && messages.length > 0) {
            flat[key] = messages[0];
          }
        }
        setFieldErrors(flat);
      }
      return;
    }

    router.push(`/orders/${res.data.id}`);
    router.refresh();
  };

  const title =
    mode === "create"
      ? "Add Order"
      : `Edit ${orderNo ?? "Order"}`;

  const subtitle =
    mode === "create"
      ? "Create a new Cash-on-Delivery order manually."
      : "Update customer details, COD amount, or courier tracking.";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-1">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover"
        >
          <ArrowLeft
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{mode === "create" ? "Back to Orders" : "Back to Order"}</span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          {title}
        </h1>
        <p className="text-sm text-text-muted">{subtitle}</p>
      </div>

      {formError && (
        <Toast
          variant="error"
          title="Could not save order"
          description={formError}
          onDismiss={() => setFormError(null)}
        />
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Customer Name"
              required
              placeholder="e.g. Ayesha Khan"
              value={values.customerName}
              onChange={(e) => handleChange("customerName", e.target.value)}
              error={fieldErrors.customerName}
              disabled={isSubmitting}
            />
            <Input
              label="Phone Number"
              required
              type="tel"
              placeholder="0300-1234567"
              hint="Pakistani mobile format (auto-normalized to 923XXXXXXXXX)"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              error={fieldErrors.phone}
              disabled={isSubmitting}
            />
          </div>

          <Textarea
            label="Delivery Address"
            required
            rows={3}
            placeholder="House, street, sector/phase, city"
            value={values.address}
            onChange={(e) => handleChange("address", e.target.value)}
            error={fieldErrors.address}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <Input
                label="Product"
                required
                placeholder="e.g. 3-Piece Lawn Suit"
                value={values.product}
                onChange={(e) => handleChange("product", e.target.value)}
                error={fieldErrors.product}
                disabled={isSubmitting}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Qty"
                required
                type="number"
                min={1}
                step={1}
                value={values.quantity}
                onChange={(e) => handleChange("quantity", e.target.value)}
                error={fieldErrors.quantity}
                disabled={isSubmitting}
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                label="Total Amount (PKR)"
                required
                type="number"
                min={1}
                step={1}
                placeholder="2800"
                value={values.totalAmount}
                onChange={(e) => handleChange("totalAmount", e.target.value)}
                error={fieldErrors.totalAmount}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <Input
              label="Courier"
              placeholder="e.g. TCS, Leopards, PostEx"
              value={values.courierName}
              onChange={(e) => handleChange("courierName", e.target.value)}
              error={fieldErrors.courierName}
              disabled={isSubmitting}
            />
            <Input
              label="Tracking Number"
              placeholder="e.g. TCS-1049"
              hint="Optional; trimmed and uppercased automatically"
              value={values.trackingNumber}
              onChange={(e) => handleChange("trackingNumber", e.target.value)}
              error={fieldErrors.trackingNumber}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Link
              href={backHref}
              className="inline-flex h-11 sm:h-10 items-center justify-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-bg hover:text-text"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" strokeWidth={1.5} />}
            >
              {isSubmitting
                ? "Saving..."
                : mode === "create"
                  ? "Create Order"
                  : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
