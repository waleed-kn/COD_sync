import { Sparkles } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export interface CaptureHeaderProps {
  creditsLeft: number;
}

export function CaptureHeader({ creditsLeft }: CaptureHeaderProps) {
  const isExhausted = creditsLeft <= 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          AI Chat to Order
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Paste a customer chat, let AI extract the order details. Review and
          confirm before saving.
        </p>
      </div>

      <div
        className={cn(
          "inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs font-medium",
          isExhausted
            ? "border-danger/30 bg-danger-soft text-danger"
            : "border-border bg-surface text-text shadow-card"
        )}
      >
        <Sparkles
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            isExhausted ? "text-danger" : "text-primary"
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="text-text-muted">AI Credits</span>
        <span
          className={cn(
            "tnum font-semibold",
            isExhausted ? "text-danger" : "text-text"
          )}
        >
          {creditsLeft} left
        </span>
      </div>
    </div>
  );
}
