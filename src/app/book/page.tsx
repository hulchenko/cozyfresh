import { Metadata } from "next";
import { BookingSection } from "@/components/sections/BookingSection";

export const metadata: Metadata = {
  title: "Book a Cleaning",
  description:
    "Schedule your cleaning service online. Choose your preferred date and time. We'll confirm within 24 hours.",
  alternates: { canonical: "/book" },
};

export default function BookPage() {
  return <BookingSection />;
}

