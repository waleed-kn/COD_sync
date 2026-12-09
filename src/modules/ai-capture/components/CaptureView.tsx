"use client";

import * as React from "react";
import { Toast } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import {
  mockExtractOrderFromChat,
  type ExtractedFieldKey,
  type ExtractedOrderFields,
} from "@/shared/mock/ai-capture";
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

export interface CaptureViewProps {
  initialChat: string;
  initialCredits: number;
  onOpenCsvImport?: () => void;
}

export function CaptureView({
  initialChat,
  initialCredits,
  onOpenCsvImport,
}: CaptureViewProps) {
  const [chatText, setChatText] = React.useState(initialChat);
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

    setState("extracting");
    setErrorMessage(null);
    setFieldErrors({});
    setToast(null);

    const result = await mockExtractOrderFromChat(chatText);

    if (!result.ok) {
      setState("error");
      setErrorMessage(result.error);
      setMissingFields([]);
      if (window.innerWidth < 1024) {
        scrollToForm();
      }
      return;
    }

    setCreditsLeft((prev) => Math.max(0, prev - 1));
    setDraft(result.draft);
    setMissingFields(result.missingFields);
    setState("success");

    if (window.innerWidth < 1024) {
      scrollToForm();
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

    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 450));
    setIsSaving(false);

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
            onOpenCsvImport={() => onOpenCsvImport?.()}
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
