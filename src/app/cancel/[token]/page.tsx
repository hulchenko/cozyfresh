"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2, XCircle, CheckCircle } from "lucide-react";
import { SurfaceCard } from "@/components/ui/surface-card";
import { SummaryRow } from "@/components/ui/summary-row";

export default function CancelBookingPage() {
  const params = useParams();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<{
    id: string;
    booking_date: string;
    customer_name: string;
    customer_address: string;
    estimated_subtotal: number;
    status: string;
    created_at: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  // Fetch booking details
  useEffect(() => {
    async function fetchBooking() {
      try {
        const response = await fetch(`/api/booking/cancel?token=${token}`);

        if (!response.ok) {
          throw new Error("Booking not found or already cancelled");
        }

        const data = await response.json();
        setBooking(data.booking);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load booking");
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchBooking();
    }
  }, [token]);

  // Handle cancellation
  const handleCancel = async () => {
    setCancelling(true);
    try {
      const response = await fetch(`/api/booking/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        throw new Error("Failed to cancel booking");
      }

      setCancelled(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel booking");
      setCancelling(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !booking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-lg border border-border bg-popover p-8 text-center">
          <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
          <h1 className="mb-2 text-2xl font-bold text-foreground">
            Booking Not Found
          </h1>
          <p className="mb-6 text-muted-foreground">
            {error ||
              "This booking could not be found or has already been cancelled."}
          </p>
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Already cancelled
  if (booking.status === "cancelled") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-lg border border-border bg-popover p-8 text-center">
          <XCircle className="mx-auto mb-4 h-16 w-16 text-yellow-500" />
          <h1 className="mb-2 text-2xl font-bold text-foreground">
            Already Cancelled
          </h1>
          <p className="mb-6 text-muted-foreground">
            This booking has already been cancelled.
          </p>
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Successfully cancelled
  if (cancelled) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-lg border border-border bg-popover p-8 text-center">
          <CheckCircle className="mx-auto mb-4 h-16 w-16 text-primary" />
          <h1 className="mb-2 text-2xl font-bold text-foreground">
            Booking Cancelled
          </h1>
          <p className="mb-6 text-muted-foreground">
            Your booking for{" "}
            {new Date(booking.booking_date).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            has been cancelled successfully.
          </p>
          <p className="mb-6 text-sm text-muted-foreground">
            You should receive a confirmation email shortly.
          </p>
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Format date
  const bookingDate = new Date(booking.booking_date).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  // Confirm cancellation
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-border bg-popover p-8">
        <h1 className="mb-4 text-center text-2xl font-bold text-foreground">
          Cancel Booking
        </h1>

        <SurfaceCard className="mb-6 p-6">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Booking Details
          </h2>
          <dl className="space-y-2 text-sm">
            <SummaryRow label="Date:" value={bookingDate} />
            <SummaryRow label="Name:" value={booking.customer_name} />
            <SummaryRow label="Address:" value={booking.customer_address} />
            <SummaryRow
              label="Est. Total:"
              value={`$${booking.estimated_subtotal}`}
            />
          </dl>
        </SurfaceCard>

        <div className="mb-6 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
          <p className="text-sm text-yellow-200">
            <strong>Note:</strong> Cancelling this booking cannot be undone. If
            you need to reschedule, please book a new appointment after
            cancelling.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            onClick={handleCancel}
            disabled={cancelling}
            variant="destructive"
            className="w-full"
          >
            {cancelling ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Cancelling...
              </>
            ) : (
              "Yes, Cancel My Booking"
            )}
          </Button>

          <Button variant="outline" asChild className="w-full">
            <Link href="/">Keep My Booking</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
