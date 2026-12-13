"use client";

import { createContext, useContext, useLayoutEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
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

/** Date line while closed days load. h-6 and w-24 are spacing steps. */
export function NextAvailableDateSkeleton() {
  return (
    <>
      <span className="sr-only" role="status">
        Loading available days
      </span>
      <Skeleton aria-hidden className="mx-auto h-6 w-24" />
    </>
  );
}
