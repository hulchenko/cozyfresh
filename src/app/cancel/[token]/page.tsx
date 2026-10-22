import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CircleHelp, CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CancelBookingSkeleton } from "@/components/booking/CancelBookingSkeleton";
import { CancelBookingForm } from "@/components/booking/CancelBookingForm";
import { ContactFallback, StatusCard } from "@/components/booking/StatusCard";
import { getBookingByToken } from "@/lib/booking-service";
import { getCancelability } from "@/lib/cancellation";
import { storedEstimate } from "@/lib/pricing-calculator";

export const metadata: Metadata = {
  title: "Cancel Booking",
  robots: "noindex",
};

const neutralIcon = "w-12 h-12 text-muted-foreground";

export default function CancelBookingPage({
  params,
}: PageProps<"/cancel/[token]">) {
  return (
    <Suspense fallback={<CancelBookingSkeleton />}>
      <CancelBooking params={params} />
    </Suspense>
  );
}

async function CancelBooking({
  params,
}: Pick<PageProps<"/cancel/[token]">, "params">) {
  const { token } = await params;
  const booking = await getBookingByToken(token);

  const cancelability = getCancelability(booking);

  if (!booking || cancelability.kind === "not_found") {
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

  if (cancelability.kind === "already_cancelled") {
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

  if (cancelability.kind === "completed") {
    return (
      <StatusCard
        icon={<CircleSlash className={neutralIcon} />}
        title="This booking is complete"
        actions={
          <Button variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        }
      >
        Thanks for choosing us. <ContactFallback /> if something wasn&apos;t
        right.
      </StatusCard>
    );
  }

  if (cancelability.kind === "too_late") {
    return (
      <StatusCard
        icon={<CircleSlash className={neutralIcon} />}
        title="Too late to cancel online"
        actions={
          <Button variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        }
      >
        Your cleaning is today or has passed. <ContactFallback /> and we&apos;ll
        help.
      </StatusCard>
    );
  }

  return (
    <CancelBookingForm
      token={token}
      late={cancelability.late}
      booking={{
        date: booking.booking_date,
        address: booking.customer_address,
        estimateCents: storedEstimate(booking).subtotalCents,
      }}
    />
  );
}
