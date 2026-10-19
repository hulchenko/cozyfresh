"use client";

import { useState, useEffect } from "react";
import {
  BookingFormData,
  CleaningFrequency,
  FormErrors,
} from "@/types/booking";
import { ErrorMessage } from "../ErrorMessage";
import { FREQUENCY_LABELS, supportsFrequency } from "@/lib/booking-utils";
import { cn } from "@/lib/utils";
import { COMPANY_PHONE_DISPLAY, COMPANY_SMS_HREF } from "@/lib/constants";
import { DayPicker } from "react-day-picker";
import { Loader2 } from "lucide-react";
import "react-day-picker/style.css";

interface DateTimeStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

interface DateAvailability {
  [dateString: string]: {
    bookings: number;
    available: boolean;
  };
}

export function DateTimeStep({
  formData,
  errors,
  updateField,
}: DateTimeStepProps) {
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<DateAvailability>({});
  const [month, setMonth] = useState<Date>(new Date());

  const getMinDate = () => {
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    minDate.setHours(0, 0, 0, 0);
    return minDate;
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate;
  };

  const fetchAvailability = async (newMonth: Date) => {
    setLoading(true);
    setMonth(newMonth);
    try {
      const year = newMonth.getFullYear();
      const monthNum = newMonth.getMonth() + 1;

      const response = await fetch(
        `/api/booking/availability?year=${year}&month=${monthNum}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch availability");
      }

      const data = await response.json();
      setAvailability(data.availability);
    } catch {
      setAvailability({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability(new Date());
  }, []);

  const isDateUnavailable = (date: Date): boolean => {
    const dateStr = date.toISOString().split("T")[0];
    return availability[dateStr]?.available === false;
  };

  const disabledDates = (date: Date) => {
    const isPast = date < getMinDate();
    const isTooFar = date > getMaxDate();
    const isFullyBooked = isDateUnavailable(date);
    const isSunday = date.getDay() === 0;
    return isPast || isTooFar || isFullyBooked || isSunday;
  };

  const handleDateChange = (date: Date | undefined) => {
    if (!date) {
      updateField("selectedDate", null);
      return;
    }

    date.setHours(0, 0, 0, 0);
    updateField("selectedDate", date);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Pick a day that works
        </h2>
        <p className="text-muted-foreground text-sm">
          Monday to Saturday. We&apos;ll confirm the time with you.
        </p>
      </div>

      <div>
        <label className="block text-foreground font-medium text-sm mb-2">
          Select a Date *
        </label>

        <div className="bg-card border border-border rounded-lg p-2 sm:p-6 relative">
          {loading && (
            <div className="absolute inset-0 bg-card/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
              <div className="flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-muted-foreground text-sm">
                  Loading availability...
                </p>
              </div>
            </div>
          )}
          <div className="mx-auto max-w-sm">
            <DayPicker
              mode="single"
              required
              selected={formData.selectedDate || undefined}
              onSelect={handleDateChange}
              disabled={disabledDates}
              month={month}
              onMonthChange={fetchAvailability}
              fromDate={getMinDate()}
              toDate={getMaxDate()}
            />
          </div>
        </div>

        <ErrorMessage message={errors.selectedDate} />

        {/* How often (only where regular visits make sense) */}
        {supportsFrequency(formData.serviceType) && (
          <fieldset className="mt-5">
            <legend className="block text-foreground font-medium text-sm mb-2">
              Want us to come regularly?
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.values(CleaningFrequency).map((value) => {
                const selected = formData.frequency === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      "flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary",
                      selected
                        ? "border-primary bg-primary/10 font-semibold text-primary"
                        : "border-border bg-card text-foreground hover:border-primary"
                    )}
                  >
                    <input
                      type="radio"
                      name="frequency"
                      value={value}
                      checked={selected}
                      onChange={() => updateField("frequency", value)}
                      className="sr-only"
                    />
                    {FREQUENCY_LABELS[value]}
                  </label>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Your estimate is for this visit. We&apos;ll talk through a
              schedule with you when we confirm.
            </p>
          </fieldset>
        )}

        <p className="mt-3 text-sm text-muted-foreground">
          Need us sooner?{" "}
          <a
            href={COMPANY_SMS_HREF}
            className="font-medium text-primary hover:underline"
          >
            Text us at {COMPANY_PHONE_DISPLAY}
          </a>
          . We sometimes have same-day openings.
        </p>
      </div>
    </div>
  );
}
