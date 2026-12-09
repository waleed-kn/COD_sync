import { Card, Skeleton } from "@/shared/components/ui";

export function CaptureSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading AI Chat to Order">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-8 w-36" rounded="full" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-6">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-44 w-full" rounded="card" />
          <div className="flex gap-2.5">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-10 w-20" />
          </div>
        </Card>

        <Card className="hidden space-y-4 lg:block lg:col-span-6">
          <Skeleton className="h-5 w-48" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    </div>
  );
}
