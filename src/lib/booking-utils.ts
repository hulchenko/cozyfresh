import { BookingStep } from "@/types/booking";

export const STEP_TITLES = {
  [BookingStep.SERVICE_DETAILS]: "Service Details",
  [BookingStep.ADD_ONS]: "Add-Ons & Extras",
  [BookingStep.DATE_TIME]: "Select Date",
  [BookingStep.CONTACT]: "Contact Information",
  [BookingStep.REVIEW]: "Review & Confirm",
};

export const TOTAL_STEPS = 5;

export function getStepProgress(currentStep: BookingStep): number {
  return ((currentStep + 1) / TOTAL_STEPS) * 100;
}

export function isStepComplete(
  step: BookingStep,
  currentStep: BookingStep
): boolean {
  return currentStep > step;
}

export function canNavigateToStep(
  targetStep: BookingStep,
  currentStep: BookingStep
): boolean {
  return targetStep <= currentStep;
}
