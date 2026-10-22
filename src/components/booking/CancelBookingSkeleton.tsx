import { Skeleton } from "@/components/ui/skeleton";

export function CancelBookingSkeleton() {
  return (
    <section
      className="flex min-h-screen items-center justify-center bg-background px-4 pt-24 pb-12"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        Loading this booking
      </p>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
        <Skeleton className="mx-auto mb-1 h-8 w-3/4" />
        <Skeleton className="mx-auto mb-6 h-5 w-full" />
        <Skeleton className="mb-6 h-[5.3rem] w-full rounded-lg sm:h-16" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </section>
  );
}
