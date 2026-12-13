import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export function ThankYouSkeleton() {
  return (
    <section
      className="relative min-h-screen bg-linear-to-b from-background via-card to-background pt-28 pb-16"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        Loading your request
      </p>
      <Container className="flex max-w-2xl flex-col items-center">
        <Skeleton className="mb-6 size-16 rounded-full" />
        <Skeleton className="mb-2 h-[2.4rem] w-56 sm:mb-4 sm:h-12" />
        <Skeleton className="mb-3 h-5 w-72 max-w-full sm:mb-8 sm:h-6" />
        <Skeleton className="mb-7 h-5 w-40 sm:hidden" />

        <div className="mb-8 w-full rounded-2xl border border-border bg-card p-5">
          <div className="divide-y divide-border">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex justify-between gap-4 py-2.5">
                <Skeleton className="h-[1.4rem] w-16" />
                <Skeleton className="h-[1.4rem] w-40" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-3 h-8 w-full sm:h-4 sm:w-2/3" />
        </div>

        <div className="mb-8 w-full">
          <Skeleton className="mb-4 h-6 w-40" />
          <div className="space-y-3">
            <Skeleton className="h-[2.8rem] w-full sm:h-6" />
            <Skeleton className="h-[2.8rem] w-full sm:h-6" />
          </div>
        </div>

        <div className="w-full space-y-4">
          <div className="flex justify-center">
            <Skeleton className="h-10 w-[11.2rem]" />
          </div>
          <Skeleton className="mx-auto h-[2.8rem] w-64 max-w-full" />
        </div>
        <Skeleton className="mt-8 h-[2.8rem] w-32" />
      </Container>
    </section>
  );
}
