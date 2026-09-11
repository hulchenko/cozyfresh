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
    <div className="min-h-screen bg-background pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} />

        {/* Form Content */}
        <div className="bg-popover rounded-lg p-5 md:p-6 shadow-soft">
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6 pt-5 border-t border-border">
            <button
              type="button"
              onClick={prevStep}
              disabled={isFirstStep}
              className="flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>

            {isLastStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                className="flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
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
