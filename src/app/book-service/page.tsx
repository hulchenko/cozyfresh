import { connection } from "next/server";
import { BookingForm } from "@/components/booking/BookingForm";
import { getAvailability } from "@/lib/booking-service";
import { nextAvailableDate } from "@/lib/booking-utils";

export default async function BookServicePage() {
  await connection();

  const availability = await getAvailability().catch((error) => {
    console.error("[Book Service] Failed to load availability:", error);
    return {};
  });

  return (
    <BookingForm
      availability={availability}
      nextAvailable={nextAvailableDate(availability)}
    />
  );
}
