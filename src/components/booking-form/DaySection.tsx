"use client";

import { Suspense, use } from "react";
import { CalendarDays } from "lucide-react";
import { START_HOURS } from "@/lib/constants";
import { ChoiceGroup } from "@/components/ui/choice";
import { ErrorMessage } from "@/components/booking-form/ErrorMessage";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatDate,
  getBookableRange,
  isBookableDate,
  toDateString,
} from "@/lib/business-calendar";
import { formatStartHour } from "@/lib/booking-wording";
import { Text } from "@/components/ui/text";

export type DayMode = "next" | "date";

/** The customer's pick. Before a pick, the next open day if there is one. */
export const dayModeFor = (picked: DayMode | null, next: string | null) =>
  picked ?? (next ? "next" : "date");

export interface DayAvailability {
  /** YYYY-MM-DD of the earliest open day, or null when nothing is open. */
  nextAvailable: string | null;
  unavailableDates: string[];
}

interface DaySectionProps {
  /** Null until the customer picks. See dayModeFor. */
  mode: DayMode | null;
  onModeChange: (mode: DayMode) => void;
  availability: Promise<DayAvailability>;
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  startHour: number;
  onStartHourChange: (hour: number) => void;
  error?: string;
}

function DayChoice({
  mode: picked,
  onModeChange,
  availability,
  selectedDate,
  onSelectDate,
}: Omit<DaySectionProps, "startHour" | "onStartHourChange" | "error">) {
  const { nextAvailable, unavailableDates } = use(availability);
  const mode = dayModeFor(picked, nextAvailable);
  const { from: minDate, to: maxDate } = getBookableRange();

  // The same rule the server enforces: notice cutoff, range and no Sundays.
  const disabledDates = (date: Date) => {
    const day = toDateString(date);
    return !isBookableDate(day) || unavailableDates.includes(day);
  };

  const handleDateChange = (date: Date | undefined) => {
    if (!date) {
      onSelectDate(null);
      return;
    }
    date.setHours(0, 0, 0, 0);
    onSelectDate(date);
  };

  return (
    <>
      <ChoiceGroup
        name="dayMode"
        legend="Day"
        value={mode}
        onChange={onModeChange}
        className="grid-cols-2"
        options={[
          {
            value: "next",
            disabled: !nextAvailable,
            label: (
              <>
                <Text
                  role="badge"
                  className="font-bold uppercase tracking-wide opacity-80"
                >
                  Next available day
                </Text>
                <Text
                  role="body"
                  as="span"
                  className="mt-0.5 font-bold text-inherit"
                >
                  {nextAvailable
                    ? formatDate(nextAvailable, "dayShort")
                    : "None online"}
                </Text>
                <Text role="small" as="span" className="mt-0.5 font-normal">
                  {nextAvailable ? "Earliest we can come" : "Call or text us"}
                </Text>
              </>
            ),
          },
          {
            value: "date",
            label: (
              <>
                <Text
                  role="badge"
                  className="flex items-center justify-center gap-1 font-bold uppercase tracking-wide opacity-80"
                >
                  <CalendarDays className="size-3.5" aria-hidden />
                  Choose a date
                </Text>
                <Text
                  role="body"
                  as="span"
                  className="mt-0.5 font-bold text-inherit"
                >
                  {selectedDate
                    ? formatDate(toDateString(selectedDate), "dayShort")
                    : "Pick another day"}
                </Text>
                <Text role="small" as="span" className="mt-0.5 font-normal">
                  Mon to Sat
                </Text>
              </>
            ),
          },
        ]}
      />

      {mode === "date" && (
        <Calendar
          mode="single"
          required
          selected={selectedDate || undefined}
          onSelect={handleDateChange}
          disabled={disabledDates}
          startMonth={minDate}
          endMonth={maxDate}
          showOutsideDays={false}
          className="mt-2 w-full rounded-lg border border-border bg-card p-2 sm:p-4"
        />
      )}
    </>
  );
}

export function DaySection({
  startHour,
  onStartHourChange,
  error,
  ...day
}: DaySectionProps) {
  return (
    <div data-invalid={error ? "true" : undefined}>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-2">
            <p className="sr-only" role="status">
              Loading available days
            </p>
            <Skeleton className="h-22 rounded-lg sm:h-23" />
            <Skeleton className="h-22 rounded-lg sm:h-23" />
          </div>
        }
      >
        <DayChoice {...day} />
      </Suspense>

      <ErrorMessage message={error} />

      <ChoiceGroup
        name="startHour"
        legend="Start time"
        value={startHour}
        onChange={onStartHourChange}
        className="mt-3 grid-cols-3"
        options={START_HOURS.map((hour) => ({
          value: hour,
          label: formatStartHour(hour),
          className: "rounded-full py-2",
        }))}
      />
    </div>
  );
}
