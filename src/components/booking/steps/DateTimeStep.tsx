'use client';

import { useState, useEffect } from 'react';
import { BookingFormData, FormErrors } from '@/types/booking';
import { ErrorMessage } from '../ErrorMessage';
import { DayPicker } from 'react-day-picker';
import { Loader2 } from 'lucide-react';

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
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState<DateAvailability>({});

  // Minimum date is tomorrow
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow;
  };

  // Max date is 3 months from now
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate;
  };

  // Fetch availability for a month when user navigates
  const fetchAvailability = async (month: Date) => {
    setLoading(true);
    try {
      const year = month.getFullYear();
      const monthNum = month.getMonth() + 1;
      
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

  // Disable dates that are in the past, too far in future, or fully booked
  const disabledDates = (date: Date) => {
    const isPast = date < getMinDate();
    const isTooFar = date > getMaxDate();
    const isFullyBooked = isDateFullyBooked(date);
    return isPast || isTooFar || isFullyBooked;
  };

  const handleDateChange = (date: Date | undefined) => {
    if (!date) {
      updateField('selectedDate', null);
      return;
    }

    // Set time to midnight to avoid timezone issues
    date.setHours(0, 0, 0, 0);
    updateField('selectedDate', date);
  };

  // Get availability indicator for a date
  const getAvailabilityIndicator = (date: Date): JSX.Element | null => {
    const dateStr = date.toISOString().split('T')[0];
    const info = availability[dateStr];

    if (!info) return null;

    const bookings = info.bookings;
    
    if (bookings === 0) {
      return (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
          <div className="w-1.5 h-1.5 rounded-full bg-neon-mint-500" />
          <div className="w-1.5 h-1.5 rounded-full bg-neon-mint-500" />
        </div>
      );
    } else if (bookings === 1) {
      return (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
        </div>
      );
    }
    // bookings >= 2 will be disabled by disabledDates
    return null;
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
        
        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-neon-mint-500" />
          </div>
        )}

        <div className="bg-dark-surface border border-dark-border rounded-lg p-4">
          <DayPicker
            mode="single"
            selected={formData.selectedDate || undefined}
            onSelect={handleDateChange}
            disabled={disabledDates}
            onMonthChange={fetchAvailability}
            className="rdp-custom"
            styles={{
              root: { width: '100%' },
              month: { width: '100%' },
            }}
            components={{
              DayContent: (props) => {
                const indicator = getAvailabilityIndicator(props.date);
                return (
                  <div className="relative w-full h-full flex items-center justify-center">
                    {props.date.getDate()}
                    {indicator}
                  </div>
                );
              },
            }}
          />
        </div>

        {/* Availability Legend */}
        <div className="mt-3 flex items-center justify-center gap-6 text-xs text-light-muted">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-neon-mint-500" />
              <div className="w-1.5 h-1.5 rounded-full bg-neon-mint-500" />
            </div>
            <span>2 slots available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
            <span>1 slot available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500" />
            <span>Fully booked</span>
          </div>
        </div>

        <ErrorMessage message={errors.selectedDate} />
      </div>

      {formData.selectedDate && (
        <div className="bg-neon-mint-500/10 border border-neon-mint-500/30 rounded-lg p-4">
          <p className="text-light-text text-sm">
            <strong className="text-neon-mint-500">Selected:</strong>{' '}
            {formData.selectedDate.toLocaleDateString('en-CA', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <p className="text-light-muted text-xs mt-1">
            We&apos;ll contact you to confirm the exact time.
          </p>
        </div>
      )}
    </div>
  );
}
