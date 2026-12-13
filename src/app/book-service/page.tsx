import { connection } from "next/server";
import { BookingForm } from "@/components/booking-form/BookingForm";
import { getUnavailableDates } from "@/lib/booking-lifecycle";
import { nextAvailableDate } from "@/lib/business-calendar";

export default function BookServicePage() {
  return <BookingForm availability={loadAvailability()} />;
}

async function loadAvailability() {
  await connection();

  const dates = await getUnavailableDates().catch((error) => {
    console.error("[Book Service] Failed to load unavailable dates:", error);
    return [];
  });

  return { unavailableDates: dates, nextAvailable: nextAvailableDate(dates) };
}
