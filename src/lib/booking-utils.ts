import { BookingStep } from "@/types/booking";

export const STEP_TITLES = {
  [BookingStep.SERVICE_DETAILS]: "Service Details",
  [BookingStep.ADD_ONS]: "Add-Ons & Extras",
  [BookingStep.DATE_TIME]: "Select Date",
  [BookingStep.CONTACT]: "Contact Information",
  [BookingStep.REVIEW]: "Review & Confirm",
};

export function isStepComplete(
  step: BookingStep,
  currentStep: BookingStep
): boolean {
  return currentStep > step;
}
