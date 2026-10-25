import { Skeleton } from "@/components/ui/skeleton";

function SkeletonRow({ columns = 1 }: { columns?: number }) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: columns }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function BookingWizardSkeleton() {
  return (
    <div className="bg-background pt-20 pb-28 xl:pb-12 px-4" aria-busy="true">
      <div className="max-w-2xl xl:max-w-6xl mx-auto">
        <h1 className="sr-only">Book your cleaning</h1>
        <p className="sr-only" role="status">
          Loading available days
        </p>

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3 rounded-lg bg-muted p-5 shadow-soft md:p-6">
            <Skeleton className="h-8 w-2/3" />
            <SkeletonRow columns={2} />
            <SkeletonRow columns={2} />
            <SkeletonRow columns={3} />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow columns={2} />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>

          <Skeleton className="hidden h-72 rounded-2xl xl:block" />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 flex gap-3 border-t border-border bg-card p-4 xl:hidden">
        <Skeleton className="h-12 flex-1" />
      </div>
    </div>
  );
}
