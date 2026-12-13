"use client";

import { createContext, useContext, useLayoutEffect } from "react";
import { formatDate } from "@/lib/business-calendar";

export type ClosedDays = {
  unavailableDates: string[];
  nextAvailable: string | null;
};

export const ClosedDaysContext = createContext<
  ((days: ClosedDays) => void) | null
>(null);

/** The date line inside "Next available day" once closed days have loaded. */
export function ClosedDaysReady({
  unavailableDates,
  nextAvailable,
}: ClosedDays) {
  const accept = useContext(ClosedDaysContext);
  useLayoutEffect(() => {
    accept?.({ unavailableDates, nextAvailable });
  }, [accept, unavailableDates, nextAvailable]);

  return nextAvailable ? formatDate(nextAvailable, "dayShort") : "None online";
}

/** Same line box as the date text, so the button does not move when the date arrives. */
export function NextAvailableDateSkeleton() {
  return (
    <>
      <span className="sr-only" role="status">
        Loading available days
      </span>
      <span
        data-slot="skeleton"
        aria-hidden
        className="absolute inset-0 animate-pulse rounded-md bg-muted"
      />
    </>
  );
}
