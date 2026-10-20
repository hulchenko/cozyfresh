"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  cancelBookingByToken,
  type CancelBookingState,
} from "@/actions/cancel-booking";

interface CancelBookingFormProps {
  token: string;
  booking: {
    date: string;
    name: string;
    address: string;
    estimatedSubtotal: number;
  };
}

const INITIAL_STATE: CancelBookingState = { status: "idle" };

export function CancelBookingForm({ token, booking }: CancelBookingFormProps) {
  const [state, cancelAction, pending] = useActionState(
    () => cancelBookingByToken(token),
    INITIAL_STATE
  );

  const bookingDate = new Date(booking.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (state.status === "cancelled") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Booking Cancelled
          </h1>
          <p className="text-muted-foreground mb-6">
            Your booking for {bookingDate} has been cancelled successfully.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            You should receive a confirmation email shortly.
          </p>
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8">
        <h1 className="text-2xl font-bold text-foreground mb-4 text-center">
          Cancel Booking
        </h1>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">
            Booking Details
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span className="text-foreground font-medium">{bookingDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name:</span>
              <span className="text-foreground font-medium">
                {booking.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address:</span>
              <span className="text-foreground font-medium">
                {booking.address}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Est. Total:</span>
              <span className="text-foreground font-medium">
                ${booking.estimatedSubtotal}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> Cancelling this booking cannot be undone. If
            you need to reschedule, please book a new appointment after
            cancelling.
          </p>
        </div>

        {state.status === "error" && (
          <p className="text-sm text-red-600 mb-4" role="alert">
            Failed to cancel booking
          </p>
        )}

        <form action={cancelAction} className="flex flex-col gap-3">
          <Button
            type="submit"
            disabled={pending}
            variant="destructive"
            className="w-full"
          >
            {pending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Cancelling...
              </>
            ) : (
              "Yes, Cancel My Booking"
            )}
          </Button>

          <Button variant="outline" asChild className="w-full">
            <Link href="/">Keep My Booking</Link>
          </Button>
        </form>
      </div>
    </div>
  );
}
