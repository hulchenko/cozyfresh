import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { auth } from "@/lib/auth";
import {
  getBookingsByStatus,
  getUpcomingManualDayBlocks,
} from "@/lib/booking-service";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex",
};

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [active, completed, cancelled, manualBlocks] = await Promise.all([
    getBookingsByStatus("active"),
    getBookingsByStatus("completed"),
    getBookingsByStatus("cancelled"),
    getUpcomingManualDayBlocks(),
  ]);

  return (
    <AdminDashboard
      bookings={{ active, completed, cancelled }}
      manualBlocks={manualBlocks}
    />
  );
}
