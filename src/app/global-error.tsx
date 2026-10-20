"use client";

import "./globals.css";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ContactFallback, StatusCard } from "@/components/booking/StatusCard";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <StatusCard
          title="Something went wrong"
          actions={<Button onClick={reset}>Try again</Button>}
        >
          The site failed to load. <ContactFallback /> if it keeps happening.
        </StatusCard>
      </body>
    </html>
  );
}
