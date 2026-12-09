"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Image as ImageIcon,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { Button, Card, Tabs } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import { MAX_CHAT_CHARS } from "@/shared/mock/ai-capture";

export type CaptureState = "idle" | "extracting" | "success" | "error";

export interface ChatInputPanelProps {
  chatText: string;
  onChatTextChange: (value: string) => void;
  state: CaptureState;
  errorMessage: string | null;
  creditsLeft: number;
  onExtract: () => void;
  onClear: () => void;
  onReviewOrder: () => void;
  onOpenCsvImport: () => void;
}

export function ChatInputPanel({
  chatText,
  onChatTextChange,
  state,
  errorMessage,
  creditsLeft,
  onExtract,
  onClear,
  onReviewOrder,
  onOpenCsvImport,
}: ChatInputPanelProps) {
  const charCount = chatText.length;
  const isNearLimit = charCount >= MAX_CHAT_CHARS - 200;
  const isAtLimit = charCount >= MAX_CHAT_CHARS;
  const isExhausted = creditsLeft <= 0;
  const isExtracting = state === "extracting";

  const handleTabChange = (tabId: string) => {
    if (tabId === "csv") {
      onOpenCsvImport();
    }
  };

  return (
    <Card className="flex h-full flex-col gap-4">
      <Tabs
        ariaLabel="Capture source"
        value="paste"
        onValueChange={handleTabChange}
        items={[
          {
            id: "paste",
            label: "Paste Chat",
            icon: <MessageSquareText className="h-4 w-4" strokeWidth={1.5} />,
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
          },
        ]}
      />

      {/* Chat bubble textarea */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="customer-chat-input"
            className="text-xs font-medium text-text-muted"
          >
            Customer message
          </label>
          <span
            className={cn(
              "tnum text-xs",
              isAtLimit
                ? "font-medium text-danger"
                : isNearLimit
                  ? "font-medium text-status-pending-text"
                  : "text-text-muted"
            )}
          >
            {charCount.toLocaleString("en-PK")} /{" "}
            {MAX_CHAT_CHARS.toLocaleString("en-PK")}
          </span>
        </div>

        <div className="rounded-card border border-primary/20 bg-primary-soft/25 p-3.5 transition-colors focus-within:border-primary">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
              aria-hidden="true"
            >
              <MessageSquareText className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>

            <textarea
              id="customer-chat-input"
              rows={7}
              maxLength={MAX_CHAT_CHARS}
              value={chatText}
              disabled={isExtracting}
              onChange={(e) =>
                onChatTextChange(e.target.value.slice(0, MAX_CHAT_CHARS))
              }
              placeholder="Paste a WhatsApp, Instagram, or Messenger chat here..."
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-text placeholder:text-text-faint focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          onClick={onExtract}
          loading={isExtracting}
          disabled={!chatText.trim() || isExhausted}
          leftIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}
          className="flex-1 sm:flex-initial"
        >
          {isExtracting ? "Extracting..." : "Extract Order"}
        </Button>

        <Button
          variant="secondary"
          onClick={onClear}
          disabled={isExtracting || !chatText}
        >
          Clear
        </Button>
      </div>

      {/* Quota exhausted notice */}
      {isExhausted && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-accent/35 bg-accent-soft/60 p-3.5 text-xs text-text"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-text">
              Daily AI credits exhausted (0 left)
            </p>
            <p className="mt-0.5 text-text-muted">
              Your quota resets tomorrow. You can still fill the order form
              manually on the right.
            </p>
          </div>
        </div>
      )}

      {/* Extraction error notice */}
      {state === "error" && errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-danger/30 bg-danger-soft/60 p-3.5 text-xs text-danger"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="font-medium">{errorMessage}</p>
        </div>
      )}

      {/* Extraction success notice */}
      {state === "success" && (
        <div
          role="status"
          className="mt-auto space-y-3 rounded-card border border-primary/20 bg-primary-soft/55 p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-text">
              Order details extracted successfully. Please review and confirm.
            </p>
          </div>

          <Button
            onClick={onReviewOrder}
            rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            className="w-full"
          >
            Review Order
          </Button>
        </div>
      )}
    </Card>
  );
}
