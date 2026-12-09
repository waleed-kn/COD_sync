import { Card, Skeleton } from "@/shared/components/ui";

export function ReconcileSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading reconciliation">
      <div className="space-y-2">
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <Skeleton className="h-10 w-full" />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <Skeleton className="h-52 w-full" rounded="card" />
        </Card>
        <Card className="space-y-3.5 lg:col-span-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    </div>
  );
}
