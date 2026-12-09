import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export interface StepItem {
  id: string;
  label: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number; // 1-based index
  className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  const safeCurrent = Math.min(Math.max(currentStep, 1), steps.length);
  const activeStep = steps[safeCurrent - 1];

  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      {/* Mobile compact view (< 640px) */}
      <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface px-3.5 py-2.5 sm:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">
            {safeCurrent}
          </span>
          <span className="truncate text-sm font-medium text-text">
            {activeStep?.label}
          </span>
        </div>
        <span className="tnum shrink-0 text-xs text-text-muted">
          Step {safeCurrent} of {steps.length}
        </span>
      </div>

      {/* Horizontal stepper (640px+) */}
      <ol className="hidden sm:flex sm:items-center sm:w-full">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < safeCurrent;
          const isActive = stepNumber === safeCurrent;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className={cn("flex items-center", !isLast && "flex-1")}
            >
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={cn(
                    "tnum flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors motion-reduce:transition-none",
                    isActive && "bg-primary text-white",
                    isCompleted && "bg-primary-soft text-primary",
                    !isActive &&
                      !isCompleted &&
                      "border border-border bg-surface text-text-muted"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    stepNumber
                  )}
                </span>
                <span
                  className={cn(
                    "text-sm whitespace-nowrap",
                    isActive
                      ? "font-medium text-text"
                      : isCompleted
                        ? "font-medium text-text-muted"
                        : "font-normal text-text-muted"
                  )}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mx-4 h-px flex-1",
                    isCompleted ? "bg-primary/40" : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
