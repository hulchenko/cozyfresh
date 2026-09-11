"use client";

import { useState, useEffect } from "react";
import { BookingFormData, FormErrors } from "@/types/booking";
import { ErrorMessage } from "../ErrorMessage";
import { SurfaceCard } from "@/components/ui/surface-card";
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
        <h2 className="mb-1 text-2xl font-bold text-foreground">Select Date</h2>
        <p className="text-sm text-muted-foreground">
          Choose when you&apos;d like us to clean
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-foreground">
          Select a Date *
        </label>

        <SurfaceCard className="relative flex min-h-[400px] items-center justify-center p-6">
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-card/80 backdrop-blur-sm">
              <div className="flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Loading availability...
                </p>
              </div>
            </div>
          )}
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
        </SurfaceCard>

        <ErrorMessage message={errors.selectedDate} />
      </div>
    </div>
  );
}
