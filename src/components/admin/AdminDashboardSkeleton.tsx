import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

// One booking card on mobile, a full row from lg.
const CARD_VISIBILITY = ["", "hidden sm:block", "hidden lg:block"];

export function AdminDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background" aria-busy="true">
      <p className="sr-only" role="status">
        Loading bookings
      </p>

      <div className="border-b border-border bg-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between border-b border-border py-4">
            <Skeleton className="h-7 w-[10.5rem]" />
            <Skeleton className="h-10 w-[9.4rem]" />
          </div>
          <div className="flex gap-2 border-b border-border py-3">
            <Skeleton className="h-11 flex-1 sm:w-[8.8rem] sm:flex-none" />
            <Skeleton className="h-11 flex-1 sm:w-[8.8rem] sm:flex-none" />
          </div>
          <div className="flex gap-2 py-3">
            {[0, 1, 2].map((tab) => (
              <Skeleton
                key={tab}
                className="h-11 flex-1 sm:w-[7.5rem] sm:flex-none"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 grid max-w-7xl items-start gap-4 px-4 pb-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {CARD_VISIBILITY.map((visibility, card) => (
          <Skeleton
            key={card}
            className={cn(
              "h-[21.4rem] rounded-lg sm:h-[22.4rem]",
              visibility
            )}
          />
        ))}
      </div>
    </div>
  );
}
