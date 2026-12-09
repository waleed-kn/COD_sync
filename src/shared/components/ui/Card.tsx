import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  padded?: boolean;
}

export function Card({
  header,
  footer,
  padded = true,
  className,
  children,
  ...props
}: CardProps) {
  const hasSlots = Boolean(header || footer);

  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface shadow-card",
        !hasSlots && padded && "p-5",
        className
      )}
      {...props}
    >
      {header && (
        <div className="border-b border-border px-5 py-4">{header}</div>
      )}
      {hasSlots ? (
        <div className={cn(padded && "p-5")}>{children}</div>
      ) : (
        children
      )}
      {footer && (
        <div className="border-t border-border px-5 py-3.5">{footer}</div>
      )}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border-b border-border px-5 py-4", className)}
      {...props}
    />
  );
}

export function CardBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border-t border-border px-5 py-3.5", className)}
      {...props}
    />
  );
}
