"use client";

import { BookingStep } from "@/types/booking";
import { STEP_TITLES, isStepComplete } from "@/lib/booking-utils";
import { Check } from "lucide-react";

interface ProgressBarProps {
  currentStep: BookingStep;
}

export function ProgressBar({ currentStep }: ProgressBarProps) {
  const steps = [
    BookingStep.SERVICE_DETAILS,
    BookingStep.ADD_ONS,
    BookingStep.DATE_TIME,
    BookingStep.CONTACT,
    BookingStep.REVIEW,
  ];

  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between max-w-4xl mx-auto">
        {steps.map((step, index) => {
          const isComplete = isStepComplete(step, currentStep);
          const isCurrent = step === currentStep;
          const isLast = index === steps.length - 1;

          return (
            <div key={step} className="flex items-center flex-1">
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                    isComplete
                      ? "bg-neon-mint-500 text-dark-bg"
                      : isCurrent
                        ? "bg-neon-mint-500 text-dark-bg"
                        : "bg-dark-surface border-2 border-dark-border text-light-muted"
                  }`}
                >
                  {isComplete ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span
                  className={`text-xs mt-2 text-center hidden md:block ${
                    isCurrent
                      ? "text-light-text font-medium"
                      : "text-light-muted"
                  }`}
                >
                  {STEP_TITLES[step]}
                </span>
              </div>

              {/* Line */}
              {!isLast && (
                <div className="flex-1 h-0.5 mx-2 bg-dark-border">
                  <div
                    className={`h-full transition-all ${
                      isComplete ? "bg-neon-mint-500" : "bg-transparent"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Step Title */}
      <div className="text-center mt-3 md:hidden">
        <span className="text-light-text font-medium">
          {STEP_TITLES[currentStep]}
        </span>
      </div>
    </div>
  );
}
