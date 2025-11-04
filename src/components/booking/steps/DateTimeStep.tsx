'use client';

import { useState, useEffect } from 'react';
import { BookingFormData, FormErrors } from '@/types/booking';
import { ErrorMessage } from '../ErrorMessage';
import { DayPicker } from 'react-day-picker';
import { Loader2 } from 'lucide-react';
import 'react-day-picker/style.css';

interface DateTimeStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => void;
}

interface DateAvailability {
  [dateString: string]: {
    bookings: number;
    available: boolean;
  };
}

export function DateTimeStep({ formData, errors, updateField }: DateTimeStepProps) {
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<DateAvailability>({});
  const [month, setMonth] = useState<Date>(new Date());

  // Minimum date is 2 days ahead
  const getMinDate = () => {
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);
    minDate.setHours(0, 0, 0, 0);
    return minDate;
  };

  // Max date is 3 months from now
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate;
  };

  // Fetch availability for a month when user navigates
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
        throw new Error('Failed to fetch availability');
      }

      const data = await response.json();
      setAvailability(data.availability);
    } catch (error) {
      console.error('Error fetching availability:', error);
      setAvailability({});
    } finally {
      setLoading(false);
    }
  };

  // Fetch availability for current month on mount
  useEffect(() => {
    fetchAvailability(new Date());
  }, []);

  // Check if a date is fully booked (2 bookings)
  const isDateFullyBooked = (date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    return availability[dateStr]?.bookings >= 2;
  };

  // Disable dates that are in the past, too far in future, fully booked, or Sundays
  const disabledDates = (date: Date) => {
    const isPast = date < getMinDate();
    const isTooFar = date > getMaxDate();
    const isFullyBooked = isDateFullyBooked(date);
    const isSunday = date.getDay() === 0;
    return isPast || isTooFar || isFullyBooked || isSunday;
  };

  const handleDateChange = (date: Date | undefined) => {
    if (!date) {
      updateField('selectedDate', null);
      return;
    }

    date.setHours(0, 0, 0, 0);
    updateField('selectedDate', date);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-light-text mb-1">Select Date</h2>
        <p className="text-light-muted text-sm">Choose when you&apos;d like us to clean</p>
      </div>

      <div>
        <label className="block text-light-text font-medium text-sm mb-2">
          Select a Date *
        </label>
        
        <div className="bg-dark-surface border border-dark-border rounded-lg p-6 min-h-[400px] flex items-center justify-center relative">
          {loading && (
            <div className="absolute inset-0 bg-dark-surface/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
              <div className="flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-neon-mint-500" />
                <p className="text-light-muted text-sm">Loading availability...</p>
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
        </div>

        <ErrorMessage message={errors.selectedDate} />
      </div>
    </div>
  );
}
