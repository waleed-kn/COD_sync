import { Card, Skeleton } from "@/shared/components/ui";

export function CustomersSkeleton() {
  return (
    <section className="space-y-5" aria-busy="true" aria-label="Loading customers">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-20" />
        </div>
      </div>

      <Card padded={false} className="divide-y divide-border">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="hidden sm:block h-4 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </Card>
    </section>
  );
}
