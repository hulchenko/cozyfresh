'use client';

import { useState, useEffect } from 'react';
import { BookingFormData, FormErrors } from '@/types/booking';
import { ErrorMessage } from '../ErrorMessage';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';

interface DateTimeStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => void;
}

interface TimeSlot {
  time: string;
  dateTime: string;
}

export function DateTimeStep({ formData, errors, updateField }: DateTimeStepProps) {
  const [availableTimes, setAvailableTimes] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (formData.selectedDate) {
      fetchAvailableTimes(formData.selectedDate);
    }
  }, [formData.selectedDate]);

  const fetchAvailableTimes = async (date: Date) => {
    setLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await fetch(`/api/booking/slots?date=${dateStr}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch slots');
      }

      const data = await response.json();
      setAvailableTimes(data.slots);
    } catch (error) {
      console.error('Error fetching times:', error);
      setAvailableTimes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (date: Date | undefined) => {
    updateField('selectedDate', date || null);
    updateField('selectedTime', '');
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-light-text mb-1">Select Date & Time</h2>
        <p className="text-light-muted text-sm">Choose when you&apos;d like us to clean</p>
      </div>

      {/* Date Selection */}
      <div>
        <label className="block text-light-text font-medium text-sm mb-2">
          Select a Date *
        </label>
        <div className="bg-dark-surface border border-dark-border rounded-lg p-4">
          <DayPicker
            mode="single"
            selected={formData.selectedDate || undefined}
            onSelect={handleDateChange}
            disabled={{ before: getMinDate() }}
            className="rdp-custom"
            styles={{
              root: { width: '100%' },
              month: { width: '100%' },
            }}
          />
        </div>
        <ErrorMessage message={errors.selectedDate} />
      </div>

      {/* Time Selection */}
      {formData.selectedDate && (
        <div>
          <label className="block text-light-text font-medium text-sm mb-2">
            Select a Time *
          </label>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-mint-500"></div>
              <span className="ml-3 text-light-muted">Loading available times...</span>
            </div>
          ) : availableTimes.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {availableTimes.map(slot => (
                <button
                  key={slot.dateTime}
                  type="button"
                  onClick={() => {
                    updateField('selectedTime', slot.time);
                    updateField('selectedDateTime', slot.dateTime);
                  }}
                  className={`px-6 py-3 rounded-lg border-2 font-medium transition-colors ${
                    formData.selectedTime === slot.time
                      ? 'border-neon-mint-500 bg-neon-mint-500/10 text-neon-mint-500'
                      : 'border-dark-border bg-dark-surface text-light-text hover:border-neon-mint-500'
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-light-muted">
              No available times for this date. Please select another date.
            </div>
          )}
          <ErrorMessage message={errors.selectedTime} />
        </div>
      )}
    </div>
  );
}

