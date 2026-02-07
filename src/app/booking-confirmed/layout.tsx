import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Confirmed - COZYFRESH",
  description:
    "Your cleaning service booking has been received. We'll contact you within 24 hours to confirm.",
  robots: "noindex", // Don't index confirmation pages
};

export default function BookingConfirmedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
