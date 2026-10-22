import { Suspense } from "react";
import { connection } from "next/server";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { BookingWizardSkeleton } from "@/components/booking/BookingWizardSkeleton";
import { getAvailability } from "@/lib/booking-service";

export default function BookServicePage() {
  return (
    <Suspense fallback={<BookingWizardSkeleton />}>
      <BookingAvailability />
    </Suspense>
  );
}

async function BookingAvailability() {
  await connection();

  const availability = await getAvailability().catch((error) => {
    console.error("[Book Service] Failed to load availability:", error);
    return {};
  });

  return <BookingWizard availability={availability} />;
}
