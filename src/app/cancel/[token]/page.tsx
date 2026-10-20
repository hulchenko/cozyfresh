import type { Metadata } from "next";
import Link from "next/link";
import { CircleHelp, CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CancelBookingForm } from "@/components/booking/CancelBookingForm";
import { ContactFallback, StatusCard } from "@/components/booking/StatusCard";
import { getBookingByToken } from "@/lib/booking-service";
import { storedEstimate } from "@/lib/pricing-calculator";

export const metadata: Metadata = {
  title: "Cancel Booking",
  robots: "noindex",
};

const neutralIcon = "w-12 h-12 text-muted-foreground";

export default async function CancelBookingPage({
  params,
}: PageProps<"/cancel/[token]">) {
  const { token } = await params;
  const booking = await getBookingByToken(token);

  if (!booking) {
    return (
      <StatusCard
        icon={<CircleHelp className={neutralIcon} />}
        title="We can't find that booking"
        actions={
          <Button variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        }
      >
        The link may be incorrect or expired. <ContactFallback /> and we&apos;ll
        sort it out.
      </StatusCard>
    );
  }

  if (booking.status === "cancelled") {
    return (
      <StatusCard
        icon={<CircleSlash className={neutralIcon} />}
        title="Already cancelled"
        actions={
          <Button asChild>
            <Link href="/book-service">Book again</Link>
          </Button>
        }
      >
        Nothing more to do. Want to rebook?
      </StatusCard>
    );
  }

  return (
    <CancelBookingForm
      token={token}
      booking={{
        date: booking.booking_date,
        address: booking.customer_address,
        estimatedSubtotal: storedEstimate(booking).subtotalCents / 100,
      }}
    />
  );
}
