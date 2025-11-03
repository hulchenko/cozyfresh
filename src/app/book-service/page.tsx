'use client';

import { useBookingForm } from '@/hooks/useBookingForm';
import { BookingStep } from '@/types/booking';
import { ProgressBar } from '@/components/booking/ProgressBar';
import { ServiceDetailsStep } from '@/components/booking/steps/ServiceDetailsStep';
import { AddOnsStep } from '@/components/booking/steps/AddOnsStep';
import { DateTimeStep } from '@/components/booking/steps/DateTimeStep';
import { ContactInfoStep } from '@/components/booking/steps/ContactInfoStep';
import { ReviewStep } from '@/components/booking/steps/ReviewStep';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useState } from 'react';

export default function BookServicePage() {
  const {
    currentStep,
    formData,
    errors,
    updateField,
    nextStep,
    prevStep,
    jumpToStep,
    validateCurrentStep,
  } = useBookingForm();

  const [submitting, setSubmitting] = useState(false);

  const handleNext = () => {
    if (validateCurrentStep()) {
      nextStep();
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/booking/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create booking');
      }

      const result = await response.json();
      
      console.log('[Booking] Full API response:', result);
      console.log('[Booking] Cal.com booking object:', result.booking);
      
      // Store booking data in session storage for confirmation page
      // Include both Cal.com response and our form data
      const confirmationData = {
        // Cal.com booking response
        uid: result.booking?.data?.uid,
        startTime: result.booking?.data?.start || formData.selectedDateTime,
        endTime: result.booking?.data?.end,
        // Our form data
        name: formData.name,
        email: formData.email,
        address: formData.address,
        estimatedTotal: result.estimatedTotal,
      };
      
      console.log('[Booking] Storing in sessionStorage:', confirmationData);
      sessionStorage.setItem('bookingConfirmation', JSON.stringify(confirmationData));
      
      // Verify it was stored
      const verify = sessionStorage.getItem('bookingConfirmation');
      console.log('[Booking] Verified storage:', verify);

      // Redirect to confirmation page
      window.location.href = '/booking-confirmed';
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert(error instanceof Error ? error.message : 'Error submitting booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case BookingStep.SERVICE_DETAILS:
        return (
          <ServiceDetailsStep
            formData={formData}
            errors={errors}
            updateField={updateField}
          />
        );
      case BookingStep.ADD_ONS:
        return <AddOnsStep formData={formData} updateField={updateField} />;
      case BookingStep.DATE_TIME:
        return (
          <DateTimeStep
            formData={formData}
            errors={errors}
            updateField={updateField}
          />
        );
      case BookingStep.CONTACT:
        return (
          <ContactInfoStep
            formData={formData}
            errors={errors}
            updateField={updateField}
          />
        );
      case BookingStep.REVIEW:
        return <ReviewStep formData={formData} jumpToStep={jumpToStep} updateField={updateField} errors={errors} />;
      default:
        return null;
    }
  };

  const isLastStep = currentStep === BookingStep.REVIEW;
  const isFirstStep = currentStep === BookingStep.SERVICE_DETAILS;

  return (
    <div className="min-h-screen bg-dark-bg pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} />

        {/* Form Content */}
        <div className="bg-dark-elevated rounded-lg p-5 md:p-6 shadow-soft">
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6 pt-5 border-t border-dark-border">
            <button
              type="button"
              onClick={prevStep}
              disabled={isFirstStep}
              className="flex items-center gap-2 px-6 py-3 rounded-lg border border-dark-border text-light-text hover:border-neon-mint-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>

            {isLastStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-8 py-3 rounded-lg bg-neon-mint-500 text-dark-bg font-semibold hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Confirm Booking
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 px-8 py-3 rounded-lg bg-neon-mint-500 text-dark-bg font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                Continue
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

