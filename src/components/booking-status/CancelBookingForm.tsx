"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactFallback, StatusCard } from "@/components/ui/status-card";
import { formatDate } from "@/lib/business-calendar";
import { formatCents } from "@/lib/estimate";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import {
  cancelBookingByToken,
  type CancelBookingState,
} from "@/actions/cancel-booking";
import { Text } from "@/components/ui/text";

interface CancelBookingFormProps {
  token: string;
  late: boolean;
  booking: {
    date: string;
    address: string;
    estimateCents: number;
  };
}

const INITIAL_STATE: CancelBookingState = { status: "idle" };

export function CancelBookingForm({
  token,
  late,
  booking,
}: CancelBookingFormProps) {
  const [state, cancelAction, pending] = useActionState(
    () => cancelBookingByToken(token),
    INITIAL_STATE
  );

  const bookingDate = formatDate(booking.date, "full");

  if (state.status === "cancelled") {
    return (
      <StatusCard
        icon={<CheckCircle className="w-12 h-12 text-primary" />}
        title="Booking cancelled"
        actions={
          <>
            <Button asChild>
              <Link href="/book-service">Book again</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </>
        }
      >
        {bookingDate} is cancelled. A confirmation is on its way.
      </StatusCard>
    );
  }

  return (
    <section className="min-h-screen bg-background flex items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8">
        <Text role="subheading" as="h1" className="mb-1 text-center">
          Cancel this booking?
        </Text>
        <p className="text-sm text-muted-foreground text-center mb-6">
          {bookingDate} · {booking.address} ·{" "}
          {formatCents(booking.estimateCents)} + GST
        </p>

        <p className="bg-muted rounded-lg p-3 text-sm text-muted-foreground mb-6">
          Need a different day instead? <ContactFallback /> and we&apos;ll move
          it. Cancelling can&apos;t be undone.
        </p>

        {late && (
          <p
            className="bg-muted rounded-lg p-3 text-sm text-foreground mb-6"
            role="note"
          >
            Your cleaning is less than 24 hours away, so cancelling now may
            incur the {PRICING_DISPLAY.minimumHours}-hour minimum charge (
            {PRICING_DISPLAY.minimumCharge}).
          </p>
        )}

        {!pending && state.status === "error" && (
          <p className="text-sm text-destructive mb-4" role="alert">
            {state.reason === "too_late" ? (
              <>
                It&apos;s too late to cancel online. <ContactFallback />.
              </>
            ) : (
              <>
                Couldn&apos;t cancel. Please try again, or <ContactFallback />.
              </>
            )}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href={`/thank-you/${token}`}>Keep my booking</Link>
          </Button>
          <form action={cancelAction}>
            <Button
              type="submit"
              disabled={pending}
              variant="outline"
              className="w-full text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              {pending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Cancel booking"
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
