import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thank you",
  description:
    "We received your cleaning booking. We will contact you within 24 hours to confirm.",
  robots: "noindex", // Don't index confirmation pages
};

export default function ThankYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
