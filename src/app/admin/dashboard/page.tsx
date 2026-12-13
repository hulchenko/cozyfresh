import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { BlockedDays } from "@/components/admin/BlockedDays";
import { BookingCard } from "@/components/admin/BookingCard";
import { auth } from "@/lib/auth";
import {
  getBookingsByStatus,
  getManualDayBlocks,
} from "@/lib/booking-lifecycle";
import { parseDashboardParams } from "./params";
import { Calendar } from "lucide-react";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex",
};

export default async function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin/dashboard">) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const params = await searchParams;
  const { section, status } = parseDashboardParams(params);

  const [active, completed, cancelled, blocks] = await Promise.all([
    getBookingsByStatus("active"),
    getBookingsByStatus("completed"),
    getBookingsByStatus("cancelled"),
    getManualDayBlocks(),
  ]);
  const bookings = { active, completed, cancelled };

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader
        section={section}
        status={status}
        counts={{
          active: active.length,
          completed: completed.length,
          cancelled: cancelled.length,
        }}
        blockedCount={blocks.length}
      />

      <div className="pt-4 pb-8">
        <Container className="mt-2">
          {section === "calendar" ? (
            <BlockedDays
              bookedDates={active.map((booking) => booking.booking_date)}
              blocks={blocks}
            />
          ) : bookings[status].length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No {status} bookings found
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
              {bookings[status].map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </Container>
      </div>
    </div>
  );
}
