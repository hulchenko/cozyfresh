"use client";

import { useBookingForm } from "@/hooks/useBookingForm";
import { BookingStep } from "@/types/booking";
import { ProgressBar } from "@/components/blocks/booking/ProgressBar";
import { ServiceDetailsStep } from "@/components/blocks/booking/steps/ServiceDetailsStep";
import { AddOnsStep } from "@/components/blocks/booking/steps/AddOnsStep";
import { DateTimeStep } from "@/components/blocks/booking/steps/DateTimeStep";
import { ContactInfoStep } from "@/components/blocks/booking/steps/ContactInfoStep";
import { ReviewStep } from "@/components/blocks/booking/steps/ReviewStep";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BookServicePage() {
  const router = useRouter();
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
      const response = await fetch("/api/booking/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("[Booking Form] API error:", result);
        const errorMessage = result.error || "Failed to create booking";
        throw new Error(errorMessage);
      }

      if (!result.success || !result.booking) {
        console.error("[Booking Form] Invalid response structure:", result);
        throw new Error("Invalid response from server");
      }

      const confirmationData = {
        name: formData.name,
        email: formData.email,
        address: formData.address,
        date: result.booking.date,
        estimatedTotal: result.estimatedTotal,
        billableHours: result.billableHours,
        cancellationToken: result.booking.cancellationToken,
      };

      sessionStorage.setItem(
        "bookingConfirmation",
        JSON.stringify(confirmationData)
      );
      router.push("/booking-confirmed");
    } catch (error) {
      console.error("[Booking Form] Error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Error submitting booking. Please try again."
      );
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

  return (
    <div className="min-h-screen bg-background px-4 pb-12 pt-24">
      <div className="mx-auto max-w-4xl">
        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} />

        {/* Form Content */}
        <div className="rounded-lg bg-popover p-5 shadow-soft md:p-6">
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="mt-6 flex justify-between border-t border-border pt-5">
            <button
              type="button"
              onClick={prevStep}
              disabled={isFirstStep}
              className="flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>

            {isLastStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Confirm Booking
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                Continue
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
