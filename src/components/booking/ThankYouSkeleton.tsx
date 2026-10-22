import { Skeleton } from "@/components/ui/skeleton";

export function ThankYouSkeleton() {
  return (
    <section
      className="relative min-h-screen bg-gradient-to-b from-background via-card to-background pt-28 pb-16"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        Loading your request
      </p>
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 size-16 rounded-full" />
        <Skeleton className="mb-4 h-12 w-56" />
        <Skeleton className="mb-2 h-5 w-72 max-w-full sm:mb-8" />
        <Skeleton className="mb-8 h-5 w-40 sm:hidden" />

        <div className="mb-8 w-full space-y-4 rounded-2xl border border-border bg-card p-5">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex justify-between gap-4">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-40" />
            </div>
          ))}
          <Skeleton className="h-3 w-2/3" />
        </div>

        <div className="mb-8 w-full space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>

        <Skeleton className="mb-4 h-12 w-44" />
        <Skeleton className="mb-8 h-5 w-64 max-w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    </section>
  );
}
