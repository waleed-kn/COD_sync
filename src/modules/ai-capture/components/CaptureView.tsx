"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Toast } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type { Result } from "@/shared/lib/result";
import type { ExtractedFieldKey, ExtractedOrderFields } from "../types";
import { CaptureHeader } from "./CaptureHeader";
import { ChatInputPanel, type CaptureState } from "./ChatInputPanel";
import { ExtractedOrderForm } from "./ExtractedOrderForm";

const EMPTY_DRAFT: ExtractedOrderFields = {
  customerName: "",
  phone: "",
  address: "",
  product: "",
  quantity: "1",
  amountPkr: "",
};

export interface ExtractOrderPayload {
  draft: ExtractedOrderFields;
  missingFields: ExtractedFieldKey[];
  creditsLeft: number;
}

export interface CaptureViewProps {
  initialCredits: number;
  extractOrderAction?: (
    chatText: string
  ) => Promise<Result<ExtractOrderPayload>>;
  createOrderAction?: (input: unknown) => Promise<Result<{ id: string }>>;
  onOpenCsvImport?: () => void;
}

export function CaptureView({
  initialCredits,
  extractOrderAction,
  createOrderAction,
  onOpenCsvImport,
}: CaptureViewProps) {
  const router = useRouter();
  const [chatText, setChatText] = React.useState("");
  const [creditsLeft, setCreditsLeft] = React.useState(initialCredits);
  const [state, setState] = React.useState<CaptureState>("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const [draft, setDraft] = React.useState<ExtractedOrderFields>(EMPTY_DRAFT);
  const [missingFields, setMissingFields] = React.useState<ExtractedFieldKey[]>([]);
  const [fieldErrors, setFieldErrors] = React.useState<
    Partial<Record<ExtractedFieldKey, string>>
  >({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [toast, setToast] = React.useState<{
    variant: "success" | "error" | "info";
    title: string;
    description?: string;
  } | null>(null);

  const formSectionRef = React.useRef<HTMLDivElement>(null);
  const firstInputRef = React.useRef<HTMLInputElement>(null);

  const showFormOnMobile =
    state !== "idle" ||
    creditsLeft <= 0 ||
    Object.values(draft).some((v, idx) => idx !== 4 && Boolean(v.trim()));

  const scrollToForm = React.useCallback(() => {
    window.requestAnimationFrame(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      firstInputRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const handleExtract = async () => {
    if (!chatText.trim() || creditsLeft <= 0) return;

    if (!extractOrderAction) {
      setState("error");
      setErrorMessage(
        "AI extraction is not connected yet. You can fill the form manually on the right."
      );
      setFieldErrors({});
      setToast(null);
      if (window.innerWidth < 1024) {
        scrollToForm();
      }
      return;
    }

    setState("extracting");
    setErrorMessage(null);
    setFieldErrors({});
    setToast(null);

    try {
      const res = await extractOrderAction(chatText);

      if (!res.ok) {
        setState("error");
        setErrorMessage(res.error);
        if (res.error.toLowerCase().includes("exhausted")) {
          setCreditsLeft(0);
        }
        if (window.innerWidth < 1024) {
          scrollToForm();
        }
        return;
      }

      setDraft(res.data.draft);
      setMissingFields(res.data.missingFields);
      setCreditsLeft(res.data.creditsLeft);
      setState("success");

      if (window.innerWidth < 1024) {
        scrollToForm();
      }
    } catch {
      setState("error");
      setErrorMessage(
        "Could not read this chat. You can try again or fill the form manually."
      );
    }
  };

  const handleClear = () => {
    setChatText("");
    setState("idle");
    setErrorMessage(null);
    setFieldErrors({});
  };

  const handleFieldChange = (field: ExtractedFieldKey, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleDiscard = () => {
    setDraft(EMPTY_DRAFT);
    setMissingFields([]);
    setFieldErrors({});
    setState("idle");
    setErrorMessage(null);
  };

  const handleSave = async () => {
    const errors: Partial<Record<ExtractedFieldKey, string>> = {};
    if (!draft.customerName.trim()) {
      errors.customerName = "Customer name is required.";
    }
    if (!draft.phone.trim()) {
      errors.phone = "Phone number is required.";
    }
    if (!draft.address.trim()) {
      errors.address = "Delivery address is required.";
    }
    if (!draft.product.trim()) {
      errors.product = "Product name is required.";
    }
    const qty = Number.parseInt(draft.quantity, 10);
    if (Number.isNaN(qty) || qty < 1) {
      errors.quantity = "Quantity must be at least 1.";
    }
    const amt = Number.parseInt(draft.amountPkr, 10);
    if (Number.isNaN(amt) || amt <= 0) {
      errors.amountPkr = "Amount must be greater than 0 PKR.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (!createOrderAction) {
      setToast({
        variant: "error",
        title: "Order saving is not connected",
      });
      return;
    }

    setIsSaving(true);
    const res = await createOrderAction({
      customerName: draft.customerName,
      phone: draft.phone,
      address: draft.address,
      product: draft.product,
      quantity: qty,
      totalAmount: amt,
    });
    setIsSaving(false);

    if (!res.ok) {
      if (res.fieldErrors) {
        const mapped: Partial<Record<ExtractedFieldKey, string>> = {
          customerName: res.fieldErrors.customerName?.[0],
          phone: res.fieldErrors.phone?.[0],
          address: res.fieldErrors.address?.[0],
          product: res.fieldErrors.product?.[0],
          quantity: res.fieldErrors.quantity?.[0],
          amountPkr: res.fieldErrors.totalAmount?.[0],
        };
        setFieldErrors(mapped);
      }
      setToast({
        variant: "error",
        title: "Could not save order",
        description: res.error,
      });
      return;
    }

    setToast({
      variant: "success",
      title: "Order saved",
      description: `${draft.customerName} · ${draft.product} (PKR ${amt.toLocaleString("en-PK")})`,
    });

    setDraft(EMPTY_DRAFT);
    setMissingFields([]);
    setFieldErrors({});
    setState("idle");
    setChatText("");
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <CaptureHeader creditsLeft={creditsLeft} />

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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ChatInputPanel
            chatText={chatText}
            onChatTextChange={setChatText}
            state={state}
            errorMessage={errorMessage}
            creditsLeft={creditsLeft}
            onExtract={handleExtract}
            onClear={handleClear}
            onReviewOrder={scrollToForm}
            onOpenCsvImport={() =>
              onOpenCsvImport ? onOpenCsvImport() : router.push("/capture?import=1")
            }
          />
        </div>

        <div
          ref={formSectionRef}
          className={cn(
            "lg:col-span-6 scroll-mt-20",
            !showFormOnMobile && "hidden lg:block"
          )}
        >
          <ExtractedOrderForm
            draft={draft}
            missingFields={missingFields}
            fieldErrors={fieldErrors}
            isExtracting={state === "extracting"}
            isSaving={isSaving}
            onFieldChange={handleFieldChange}
            onDiscard={handleDiscard}
            onSave={handleSave}
            firstInputRef={firstInputRef}
          />
        </div>
      </div>
    </div>
  );
}
