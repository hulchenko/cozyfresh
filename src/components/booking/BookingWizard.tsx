"use client";

import { useBookingForm } from "@/hooks/useBookingForm";
import { BookingStep } from "@/types/booking";
import { ProgressBar } from "@/components/booking/ProgressBar";
import { ServiceDetailsStep } from "@/components/booking/steps/ServiceDetailsStep";
import { AddOnsStep } from "@/components/booking/steps/AddOnsStep";
import { DateTimeStep } from "@/components/booking/steps/DateTimeStep";
import { ContactInfoStep } from "@/components/booking/steps/ContactInfoStep";
import { ReviewStep } from "@/components/booking/steps/ReviewStep";
import {
  EstimateBar,
  EstimateCard,
} from "@/components/booking/RunningEstimate";
import { buildEstimateView } from "@/lib/estimate-view";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { submitBooking } from "@/actions/booking";
import { trackLead } from "@/lib/meta-pixel";
import { ContactFallback } from "@/components/booking/StatusCard";
import { toDateString } from "@/lib/booking-utils";
import type { DateAvailability } from "@/lib/booking-service";

export function BookingWizard({
  availability,
}: {
  availability: DateAvailability;
}) {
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

  const router = useRouter();
  const [submitting, startSubmit] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [redirecting, setRedirecting] = useState(false);

  const handleNext = () => {
    if (validateCurrentStep()) {
      nextStep();
    }
  };

  const handleSubmit = () => {
    if (!validateCurrentStep()) return;

    const { selectedDate } = formData;
    if (!selectedDate) return;

    setSubmitError(undefined);
    startSubmit(async () => {
      try {
        const result = await submitBooking({
          ...formData,
          selectedDate: toDateString(selectedDate),
        });
        if ("error" in result) {
          setSubmitError(result.error);
          return;
        }
        setRedirecting(true);
        trackLead(result.token);
        router.push(`/thank-you/${result.token}`);
      } catch (error) {
        console.error("[Booking Form] Error:", error);
        setSubmitError("Error submitting booking. Please try again.");
      }
    });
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
            availability={availability}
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
        return (
          <ReviewStep
            formData={formData}
            jumpToStep={jumpToStep}
            updateField={updateField}
            errors={errors}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === BookingStep.REVIEW;
  const isFirstStep = currentStep === BookingStep.SERVICE_DETAILS;
  const estimate = buildEstimateView(formData);
  const busy = submitting || redirecting;

  const primaryAction = isLastStep ? (
    <button
      type="button"
      onClick={handleSubmit}
      disabled={busy}
      className="flex flex-1 xl:flex-none items-center justify-center gap-2 px-5 sm:px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {busy ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Sending...
        </>
      ) : (
        <>
          Send my booking request
          <ArrowRight className="w-5 h-5" />
        </>
      )}
    </button>
  ) : (
    <button
      type="button"
      onClick={handleNext}
      className="flex shrink-0 items-center justify-center gap-2 px-5 sm:px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
    >
      Continue
      <ArrowRight className="w-5 h-5" />
    </button>
  );

  return (
    <div data-booking-flow className="bg-background pt-20 pb-28 xl:pb-12 px-4">
      <div className="max-w-2xl xl:max-w-6xl mx-auto">
        <h1 className="sr-only">Book your cleaning</h1>
        <ProgressBar currentStep={currentStep} />

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="bg-muted rounded-lg p-5 md:p-6 shadow-soft">
            {renderStep()}

            {submitError && (
              <p className="mt-4 text-sm text-error" role="alert">
                {submitError} <ContactFallback /> to book directly.
              </p>
            )}

            {/* Navigation Buttons */}
            <div className="hidden xl:flex flex-wrap justify-between gap-3 mt-6 pt-5 border-t border-border">
              <button
                type="button"
                onClick={prevStep}
                disabled={isFirstStep}
                className="flex items-center gap-2 px-4 sm:px-6 py-3 rounded-lg border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
              {primaryAction}
            </div>
          </div>

          <div className="hidden xl:block">
            <EstimateCard estimate={estimate} />
          </div>
        </div>
      </div>

      <EstimateBar estimate={estimate} showEstimate={!isLastStep}>
        {!isFirstStep && (
          <button
            type="button"
            onClick={prevStep}
            aria-label="Back"
            className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border text-foreground hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        {primaryAction}
      </EstimateBar>
    </div>
  );
}
