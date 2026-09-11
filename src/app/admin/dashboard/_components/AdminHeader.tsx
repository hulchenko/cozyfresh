import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AdminSection = "bookings" | "calendar";
type BookingStatusTab = "active" | "completed" | "cancelled";

type AdminHeaderProps = {
  section: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  manualBlockCount: number;
  bookingStatusTab: BookingStatusTab;
  onBookingStatusTabChange: (tab: BookingStatusTab) => void;
  tabCounts: { active: number; completed: number; cancelled: number };
};

export function AdminHeader({
  section,
  onSectionChange,
  manualBlockCount,
  bookingStatusTab,
  onBookingStatusTabChange,
  tabCounts,
}: AdminHeaderProps) {
  return (
    <div className="fixed left-0 right-0 top-16 z-40 border-b border-border bg-popover lg:top-[72px]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex items-center justify-between border-b border-border py-4">
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Admin Dashboard
          </h1>
          <Button
            variant="outline"
            size="lg"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="sm:inline">Sign Out</span>
          </Button>
        </div>

        {/* Primary: Bookings vs Calendar */}
        <div className="flex flex-wrap gap-2 border-b border-border py-3">
          <button
            type="button"
            onClick={() => onSectionChange("bookings")}
            className={cn(
              "flex-1 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors sm:min-w-[140px] sm:flex-none sm:text-base",
              section === "bookings"
                ? "bg-primary/20 text-primary ring-1 ring-primary/40"
                : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
            )}
          >
            Bookings
          </button>
          <button
            type="button"
            onClick={() => onSectionChange("calendar")}
            className={cn(
              "flex-1 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors sm:min-w-[140px] sm:flex-none sm:text-base",
              section === "calendar"
                ? "bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40"
                : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
            )}
          >
            Calendar
            {manualBlockCount > 0 && (
              <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs">
                {manualBlockCount}
              </span>
            )}
          </button>
        </div>

        {/* Secondary: booking status (only under Bookings) */}
        {section === "bookings" && (
          <div className="flex flex-wrap gap-2 py-3">
            <button
              type="button"
              onClick={() => onBookingStatusTabChange("active")}
              className={cn(
                "flex-1 rounded-md px-4 py-2.5 font-medium transition-colors sm:min-w-[120px] sm:flex-none",
                bookingStatusTab === "active"
                  ? "bg-green-600 text-white"
                  : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              Active
              {tabCounts.active > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {tabCounts.active}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onBookingStatusTabChange("completed")}
              className={cn(
                "flex-1 rounded-md px-4 py-2.5 font-medium transition-colors sm:min-w-[120px] sm:flex-none",
                bookingStatusTab === "completed"
                  ? "bg-yellow-600 text-white"
                  : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              Completed
              {tabCounts.completed > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {tabCounts.completed}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onBookingStatusTabChange("cancelled")}
              className={cn(
                "flex-1 rounded-md px-4 py-2.5 font-medium transition-colors sm:min-w-[120px] sm:flex-none",
                bookingStatusTab === "cancelled"
                  ? "bg-red-600 text-white"
                  : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              Cancelled
              {tabCounts.cancelled > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {tabCounts.cancelled}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
