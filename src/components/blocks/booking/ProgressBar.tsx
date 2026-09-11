"use client";

import { BookingStep } from "@/types/booking";
import { STEP_TITLES, isStepComplete } from "@/lib/booking-utils";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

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
      <div className="mx-auto flex max-w-4xl items-center justify-between">
        {steps.map((step, index) => {
          const isComplete = isStepComplete(step, currentStep);
          const isCurrent = step === currentStep;
          const isLast = index === steps.length - 1;

          return (
            <div key={step} className="flex flex-1 items-center">
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full font-semibold transition-colors",
                    isComplete || isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-border bg-card text-muted-foreground"
                  )}
                >
                  {isComplete ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span
                  className={cn(
                    "mt-2 hidden text-center text-xs md:block",
                    isCurrent
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {STEP_TITLES[step]}
                </span>
              </div>

              {/* Line */}
              {!isLast && (
                <div className="mx-2 h-0.5 flex-1 bg-border">
                  <div
                    className={cn(
                      "h-full transition-all",
                      isComplete ? "bg-primary" : "bg-transparent"
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Step Title */}
      <div className="mt-3 text-center md:hidden">
        <span className="font-medium text-foreground">
          {STEP_TITLES[currentStep]}
        </span>
      </div>
    </div>
  );
}
