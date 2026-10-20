"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ContactFallback, StatusCard } from "@/components/booking/StatusCard";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Booking page error:", error);
  }, [error]);

  return (
    <StatusCard
      title="Something went wrong"
      actions={<Button onClick={reset}>Try again</Button>}
    >
      The booking form didn&apos;t load, and nothing was submitted.{" "}
      <ContactFallback /> to book directly.
    </StatusCard>
  );
}
