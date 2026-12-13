import { Suspense } from "react";
import { connection } from "next/server";
import { BookingForm } from "@/components/booking-form/BookingForm";
import {
  ClosedDaysReady,
  NextAvailableDateSkeleton,
} from "@/components/booking-form/closed-days";
import { getUnavailableDates } from "@/lib/booking-lifecycle";
import { nextAvailableDate } from "@/lib/business-calendar";

/**
 * Closed days come from the database. They stream into the next-available
 * date line. The rest of the form is ready at once.
 */
export default function BookServicePage() {
  return (
    <BookingForm
      closedDays={
        <Suspense fallback={<NextAvailableDateSkeleton />}>
          <ClosedDays />
        </Suspense>
      }
    />
  );
}

async function ClosedDays() {
  await connection();
  const unavailableDates = await getUnavailableDates().catch((error) => {
    console.error("[Book Service] Failed to load unavailable dates:", error);
    return [];
  });

  return (
    <ClosedDaysReady
      unavailableDates={unavailableDates}
      nextAvailable={nextAvailableDate(unavailableDates)}
    />
  );
}
