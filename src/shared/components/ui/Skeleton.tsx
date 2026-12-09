import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: "control" | "card" | "full";
}

const RADIUS_CLASSES = {
  control: "rounded-control",
  card: "rounded-card",
  full: "rounded-full",
};

export function Skeleton({
  rounded = "control",
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse motion-reduce:animate-none bg-border/70",
        RADIUS_CLASSES[rounded],
        className
      )}
      {...props}
    />
  );
}
