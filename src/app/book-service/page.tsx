import { connection } from "next/server";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { getAvailability } from "@/lib/booking-service";

export default async function BookServicePage() {
  await connection();

  const availability = await getAvailability().catch((error) => {
    console.error("[Book Service] Failed to load availability:", error);
    return {};
  });

  return <BookingWizard availability={availability} />;
}
