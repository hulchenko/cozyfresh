"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2, XCircle, CheckCircle } from "lucide-react";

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
      <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-neon-mint-500 mx-auto mb-4" />
          <p className="text-light-muted">Loading booking details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !booking) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-dark-elevated border border-dark-border rounded-lg p-8 text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-light-text mb-2">
            Booking Not Found
          </h1>
          <p className="text-light-muted mb-6">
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
      <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-dark-elevated border border-dark-border rounded-lg p-8 text-center">
          <XCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-light-text mb-2">
            Already Cancelled
          </h1>
          <p className="text-light-muted mb-6">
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
      <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-dark-elevated border border-dark-border rounded-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-neon-mint-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-light-text mb-2">
            Booking Cancelled
          </h1>
          <p className="text-light-muted mb-6">
            Your booking for{" "}
            {new Date(booking.booking_date).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            has been cancelled successfully.
          </p>
          <p className="text-sm text-light-subtle mb-6">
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
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-dark-elevated border border-dark-border rounded-lg p-8">
        <h1 className="text-2xl font-bold text-light-text mb-4 text-center">
          Cancel Booking
        </h1>

        <div className="bg-dark-surface border border-dark-border rounded-lg p-6 mb-6">
          <h2 className="text-sm font-semibold text-light-muted mb-3">
            Booking Details
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-light-muted">Date:</span>
              <span className="text-light-text font-medium">{bookingDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-muted">Name:</span>
              <span className="text-light-text font-medium">
                {booking.customer_name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-muted">Address:</span>
              <span className="text-light-text font-medium">
                {booking.customer_address}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-muted">Est. Total:</span>
              <span className="text-light-text font-medium">
                ${booking.estimated_subtotal}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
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
        </div>
      </div>
    </div>
  );
}
