"use client";

import { BookingStep } from "@/types/booking";
import { STEP_TITLES, isStepComplete } from "@/lib/booking-utils";
import { Check } from "lucide-react";

interface ProgressBarProps {
  currentStep: BookingStep;
}

const STEPS = [
  BookingStep.SERVICE_DETAILS,
  BookingStep.ADD_ONS,
  BookingStep.DATE_TIME,
  BookingStep.CONTACT,
  BookingStep.REVIEW,
];

export function ProgressBar({ currentStep }: ProgressBarProps) {
  return (
    <div className="w-full py-4">
      <ol className="grid grid-cols-5">
        {STEPS.map((step, index) => {
          const isComplete = isStepComplete(step, currentStep);
          const isCurrent = step === currentStep;
          const isReached = isComplete || isCurrent;

          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center"
            >
              {/* Line back to the previous circle */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 sm:top-5 ${
                    isReached ? "bg-primary" : "bg-border"
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex size-8 items-center justify-center rounded-full font-semibold sm:size-10 ${
                  isReached
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-border bg-card text-muted-foreground"
                }`}
              >
                {isComplete ? <Check className="size-5" /> : index + 1}
              </span>

              <span className="sr-only">{STEP_TITLES[step]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
