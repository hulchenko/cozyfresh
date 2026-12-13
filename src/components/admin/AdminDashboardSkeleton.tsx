import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/ui/container";

// One booking card on mobile, a full row from lg.
const CARD_VISIBILITY = ["", "hidden sm:block", "hidden lg:block"];

export function AdminDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background" aria-busy="true">
      <p className="sr-only" role="status">
        Loading bookings
      </p>

      <div className="border-b border-border bg-muted">
        <Container>
          <div className="flex items-center justify-between border-b border-border py-4">
            <Skeleton className="h-7 w-42" />
            <Skeleton className="h-10 w-38" />
          </div>
          <div className="flex gap-2 border-b border-border py-3">
            <Skeleton className="h-11 flex-1 sm:w-35 sm:flex-none" />
            <Skeleton className="h-11 flex-1 sm:w-35 sm:flex-none" />
          </div>
          <div className="flex gap-2 py-3">
            {[0, 1, 2].map((tab) => (
              <Skeleton
                key={tab}
                className="h-11 flex-1 sm:w-30 sm:flex-none"
              />
            ))}
          </div>
        </Container>
      </div>

      <Container className="mt-6 grid items-start gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
        {CARD_VISIBILITY.map((visibility, card) => (
          <Skeleton
            key={card}
            className={cn("h-86 rounded-lg sm:h-90", visibility)}
          />
        ))}
      </Container>
    </div>
  );
}
