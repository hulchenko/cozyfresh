import type { AdminSection } from "@/components/admin/AdminHeader";
import type { BookingStatus } from "@/types/database";

const STATUSES: BookingStatus[] = ["active", "completed", "cancelled"];

type Param = string | string[] | undefined;

/** Reads the dashboard's query string; anything unexpected falls back to the defaults. */
export function parseDashboardParams(params: Record<string, Param>): {
  section: AdminSection;
  status: BookingStatus;
} {
  return {
    section: params.section === "calendar" ? "calendar" : "bookings",
    status: STATUSES.find((s) => s === params.status) ?? "active",
  };
}
