import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CancelBookingForm } from "@/components/booking/CancelBookingForm";
import { getBookingByToken } from "@/lib/booking-service";

export const metadata: Metadata = {
  title: "Cancel Booking",
  robots: "noindex",
};

function Notice({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8 text-center">
        {icon}
        <h1 className="text-2xl font-bold text-foreground mb-2">{title}</h1>
        <p className="text-muted-foreground mb-6">{children}</p>
        <Button asChild>
          <Link href="/">Return to Home</Link>
        </Button>
      </div>
    </div>
  );
}

export default async function CancelBookingPage({
  params,
}: PageProps<"/cancel/[token]">) {
  const { token } = await params;
  const booking = await getBookingByToken(token);

  if (!booking) {
    return (
      <Notice
        icon={<XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />}
        title="Booking Not Found"
      >
        Booking not found or already cancelled
      </Notice>
    );
  }

  if (booking.status === "cancelled") {
    return (
      <Notice
        icon={<XCircle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />}
        title="Already Cancelled"
      >
        This booking has already been cancelled.
      </Notice>
    );
  }

  return (
    <CancelBookingForm
      token={token}
      booking={{
        date: booking.booking_date,
        name: booking.customer_name,
        address: booking.customer_address,
        estimatedSubtotal: booking.estimated_subtotal,
      }}
    />
  );
}
