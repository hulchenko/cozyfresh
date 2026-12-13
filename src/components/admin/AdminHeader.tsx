import Link from "next/link";
import { LogOut } from "lucide-react";
import { logoutAdmin } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import type { BookingStatus } from "@/types/database";
import { Text, textRoles } from "@/components/ui/text";
import { Container } from "@/components/ui/container";

export type AdminSection = "bookings" | "calendar";

interface AdminHeaderProps {
  section: AdminSection;
  status: BookingStatus;
  counts: Record<BookingStatus, number>;
  blockedCount: number;
}

const STATUS_TABS: { status: BookingStatus; label: string; active: string }[] =
  [
    {
      status: "active",
      label: "Active",
      active: "bg-primary text-primary-foreground",
    },
    {
      status: "completed",
      label: "Completed",
      active: "bg-warning text-primary-foreground",
    },
    {
      status: "cancelled",
      label: "Cancelled",
      active: "bg-destructive text-destructive-foreground",
    },
  ];

const INACTIVE =
  "bg-card text-muted-foreground hover:bg-background hover:text-foreground";

function sectionTab(isActive: boolean) {
  return `flex-1 sm:flex-none sm:min-w-[140px] py-2.5 px-4 rounded-md font-semibold ${textRoles.controlSmall.classes} text-center transition-colors ${
    isActive
      ? "border border-foreground bg-card text-foreground"
      : `border border-transparent ${INACTIVE}`
  }`;
}

export function AdminHeader({
  section,
  status,
  counts,
  blockedCount,
}: AdminHeaderProps) {
  return (
    <div className="sticky top-0 z-40 bg-muted border-b border-border">
      <Container>
        <div className="flex items-center justify-between py-4 border-b border-border">
          <Text role="subheading" as="h1">
            Admin Dashboard
          </Text>
          <form action={logoutAdmin}>
            <Button type="submit" variant="secondary">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </form>
        </div>

        <nav
          aria-label="Admin sections"
          className="flex flex-wrap gap-2 py-3 border-b border-border"
        >
          <Link
            href="/admin/dashboard?section=bookings"
            aria-current={section === "bookings" ? "page" : undefined}
            className={sectionTab(section === "bookings")}
          >
            Bookings
          </Link>
          <Link
            href="/admin/dashboard?section=calendar"
            aria-current={section === "calendar" ? "page" : undefined}
            className={sectionTab(section === "calendar")}
          >
            Calendar
            {blockedCount > 0 && (
              <Text
                role="badge"
                className="ml-2 px-2 py-0.5 rounded-full font-semibold bg-muted"
              >
                {blockedCount}
              </Text>
            )}
          </Link>
        </nav>

        {section === "bookings" && (
          <nav
            aria-label="Booking status"
            className="flex flex-wrap gap-2 py-3"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = tab.status === status;
              return (
                <Link
                  key={tab.status}
                  href={`/admin/dashboard?section=bookings&status=${tab.status}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium ${textRoles.controlSmall.classes} text-center transition-colors ${
                    isActive ? tab.active : INACTIVE
                  }`}
                >
                  {tab.label}
                  {counts[tab.status] > 0 && (
                    <Text
                      role="badge"
                      className="ml-2 px-2 py-0.5 rounded-full font-semibold bg-primary-foreground/20"
                    >
                      {counts[tab.status]}
                    </Text>
                  )}
                </Link>
              );
            })}
          </nav>
        )}
      </Container>
    </div>
  );
}
