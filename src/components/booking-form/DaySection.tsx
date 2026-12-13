"use client";

import type { ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { START_HOURS } from "@/lib/constants";
import { ChoiceGroup } from "@/components/ui/choice";
import { ErrorMessage } from "@/components/booking-form/ErrorMessage";
import { Calendar } from "@/components/ui/calendar";
import {
  formatDate,
  getBookableRange,
  isBookableDate,
  toDateString,
} from "@/lib/business-calendar";
import { formatStartHour } from "@/lib/booking-wording";
import { Text } from "@/components/ui/text";

export type DayMode = "next" | "date";

interface DaySectionProps {
  mode: DayMode;
  onModeChange: (mode: DayMode) => void;
  /** YYYY-MM-DD of the earliest open day, or null when nothing is open. */
  nextAvailable: string | null;
  /** Closed days are still loading. Both day buttons stay disabled. */
  pending?: boolean;
  /** The next-available date line. A skeleton while closed days load. */
  dateLine?: ReactNode;
  unavailableDates: string[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  startHour: number;
  onStartHourChange: (hour: number) => void;
  error?: string;
}

export function DaySection({
  mode,
  onModeChange,
  nextAvailable,
  pending = false,
  dateLine,
  unavailableDates,
  selectedDate,
  onSelectDate,
  startHour,
  onStartHourChange,
  error,
}: DaySectionProps) {
  const range = mode === "date" ? getBookableRange() : null;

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
            disabled: pending || !nextAvailable,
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
                  className="mt-0.5 inline-grid font-bold text-inherit"
                >
                  <span
                    className="invisible col-start-1 row-start-1"
                    aria-hidden
                  >
                    Wed, Dec 30
                  </span>
                  <span
                    className="invisible col-start-1 row-start-1"
                    aria-hidden
                  >
                    None online
                  </span>
                  <span className="relative col-start-1 row-start-1 text-center">
                    {dateLine ??
                      (nextAvailable
                        ? formatDate(nextAvailable, "dayShort")
                        : "None online")}
                  </span>
                </Text>
                <Text role="small" as="span" className="mt-0.5 font-normal">
                  {pending || nextAvailable
                    ? "Earliest we can come"
                    : "Call or text us"}
                </Text>
              </>
            ),
          },
          {
            value: "date",
            disabled: pending,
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

      {mode === "date" && range && (
        <Calendar
          mode="single"
          required
          selected={selectedDate || undefined}
          onSelect={handleDateChange}
          disabled={disabledDates}
          startMonth={range.from}
          endMonth={range.to}
          showOutsideDays={false}
          className="mt-2 w-full rounded-lg border border-border bg-card p-2 sm:p-4"
        />
      )}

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
