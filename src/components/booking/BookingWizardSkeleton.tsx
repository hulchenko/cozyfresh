import { Skeleton } from "@/components/ui/skeleton";

const STEP_COUNT = 5;

function SkeletonField() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-3 w-2/3" />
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

        <div className="w-full py-4">
          <div className="grid grid-cols-5">
            {Array.from({ length: STEP_COUNT }, (_, step) => (
              <div key={step} className="flex justify-center">
                <Skeleton className="size-8 rounded-full sm:size-10" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6 rounded-lg bg-muted p-5 shadow-soft md:p-6">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <div className="space-y-5">
              <SkeletonField />
              <SkeletonField />
              <Skeleton className="h-[18.5rem] w-full rounded-lg sm:h-[10.375rem]" />
              <SkeletonField />
            </div>
            <div className="hidden justify-between border-t border-border pt-5 xl:flex">
              <Skeleton className="h-12 w-24" />
              <Skeleton className="h-12 w-36" />
            </div>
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
