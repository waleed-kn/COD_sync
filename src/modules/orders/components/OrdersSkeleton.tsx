import { Card, Skeleton } from "@/shared/components/ui";

export function OrdersSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading orders">
      {/* Header skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-full sm:w-64" />
          <Skeleton className="h-10 w-24 shrink-0" />
          <Skeleton className="h-10 w-28 shrink-0" />
        </div>
      </div>

      {/* Desktop table skeleton */}
      <Card className="hidden md:block" padded={false}>
        <div className="divide-y divide-border px-5 py-3">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-20" rounded="full" />
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-6 w-6" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Mobile card skeletons */}
      <div className="space-y-3 md:hidden">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Card key={idx} className="p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-14" />
            </div>
            <Skeleton className="mt-2.5 h-5 w-36" />
            <Skeleton className="mt-1.5 h-3.5 w-28" />
            <div className="mt-3 flex items-center justify-between">
              <Skeleton className="h-6 w-20" rounded="full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
