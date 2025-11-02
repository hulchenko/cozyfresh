'use client';

import { useState } from 'react';
import { BookingFormData, BookingStep } from '@/types/booking';
import { calculateBookingPrice } from '@/lib/pricing-calculator';
import { PriceBreakdown } from '../PriceBreakdown';
import { Edit2 } from 'lucide-react';

interface ReviewStepProps {
  formData: BookingFormData;
  jumpToStep: (step: BookingStep) => void;
}

export function ReviewStep({ formData, jumpToStep }: ReviewStepProps) {
  const [accepted, setAccepted] = useState(false);
  const pricing = calculateBookingPrice(formData);

  const getServiceTypeName = (type: string) => {
    const names: Record<string, string> = {
      regular: 'Regular Clean / AirBnb',
      'deep-clean': 'Deep Clean / Move Out',
    };
    return names[type] || type;
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Not selected';
    return date.toLocaleDateString('en-CA', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-light-text mb-1">Review Your Booking</h2>
        <p className="text-light-muted">Please review all details before confirming</p>
      </div>

      {/* Service Details */}
      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">Service Details</h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.SERVICE_DETAILS)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Service Type:</dt>
            <dd className="text-light-text font-medium">{getServiceTypeName(formData.serviceType)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Square Footage:</dt>
            <dd className="text-light-text font-medium">{formData.squareFootage} sq ft</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Bedrooms:</dt>
            <dd className="text-light-text font-medium">{formData.bedrooms}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Bathrooms:</dt>
            <dd className="text-light-text font-medium">{formData.bathrooms}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Kitchens:</dt>
            <dd className="text-light-text font-medium">{formData.kitchens}</dd>
          </div>
          {formData.windows > 0 && (
            <div className="flex justify-between">
              <dt className="text-light-muted">Windows:</dt>
              <dd className="text-light-text font-medium">{formData.windows}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Date & Time */}
      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">Date & Time</h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.DATE_TIME)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Date:</dt>
            <dd className="text-light-text font-medium">{formatDate(formData.selectedDate)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Time:</dt>
            <dd className="text-light-text font-medium">{formData.selectedTime || 'Not selected'}</dd>
          </div>
        </dl>
      </div>

      {/* Contact Information */}
      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">Contact Information</h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.CONTACT)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Name:</dt>
            <dd className="text-light-text font-medium">{formData.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Email:</dt>
            <dd className="text-light-text font-medium">{formData.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Phone:</dt>
            <dd className="text-light-text font-medium">{formData.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Address:</dt>
            <dd className="text-light-text font-medium">{formData.address}</dd>
          </div>
        </dl>
      </div>

      {/* Price Breakdown */}
      <PriceBreakdown breakdown={pricing} />

      {/* Terms Acceptance */}
      <label className="flex items-start gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          className="w-5 h-5 mt-0.5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
        />
        <span className="text-light-text text-sm">
          I accept this estimate and understand that the final price may be adjusted on-site based on actual conditions.
          I agree to the{' '}
          <a href="/terms" target="_blank" className="text-neon-mint-500 hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" target="_blank" className="text-neon-mint-500 hover:underline">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      {!accepted && (
        <p className="text-error text-sm text-center">
          Please accept the terms to continue
        </p>
      )}
    </div>
  );
}

