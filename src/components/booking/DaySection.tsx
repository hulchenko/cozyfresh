"use client";

import { CalendarDays } from "lucide-react";
import { ChoiceGroup } from "@/components/booking/ChoiceGroup";
import { ErrorMessage } from "@/components/booking/ErrorMessage";
import { Calendar, getBookableRange } from "@/components/ui/calendar";
import type { DateAvailability } from "@/lib/booking-service";
import {
  formatDayShort,
  isBookableDate,
  toDateString,
} from "@/lib/booking-utils";

export type DayMode = "next" | "date";

interface DaySectionProps {
  mode: DayMode;
  onModeChange: (mode: DayMode) => void;
  /** YYYY-MM-DD of the earliest open day, or null when nothing is open. */
  nextAvailable: string | null;
  availability: DateAvailability;
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  error?: string;
}

export function DaySection({
  mode,
  onModeChange,
  nextAvailable,
  availability,
  selectedDate,
  onSelectDate,
  error,
}: DaySectionProps) {
  const { from: minDate, to: maxDate } = getBookableRange();

  // The same rule the server enforces: notice cutoff, range and no Sundays.
  const disabledDates = (date: Date) => {
    const day = toDateString(date);
    return !isBookableDate(day) || (availability[day]?.full ?? false);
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
    <div data-invalid={error ? "true" : undefined}>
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
                <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                  Next available day
                </span>
                <span className="mt-0.5 text-base font-bold">
                  {nextAvailable
                    ? formatDayShort(nextAvailable)
                    : "None online"}
                </span>
                <span className="mt-0.5 text-xs font-normal text-muted-foreground">
                  {nextAvailable ? "Earliest we can come" : "Call or text us"}
                </span>
              </>
            ),
          },
          {
            value: "date",
            label: (
              <>
                <span className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wide opacity-80">
                  <CalendarDays className="size-3.5" aria-hidden />
                  Choose a date
                </span>
                <span className="mt-0.5 text-base font-bold">
                  {selectedDate
                    ? formatDayShort(toDateString(selectedDate))
                    : "Pick another day"}
                </span>
                <span className="mt-0.5 text-xs font-normal text-muted-foreground">
                  Mon to Sat
                </span>
              </>
            ),
          },
        ]}
      />

      {mode === "date" && (
        <div className="mt-2 rounded-lg border border-border bg-card p-2 sm:p-4">
          <Calendar
            mode="single"
            required
            selected={selectedDate || undefined}
            onSelect={handleDateChange}
            disabled={disabledDates}
            fromDate={minDate}
            toDate={maxDate}
          />
        </div>
      )}

      <ErrorMessage message={error} />
    </div>
  );
}
