import { useState, useCallback } from "react";
import {
  BookingFormData,
  BookingStep,
  ServiceType,
  CleaningFrequency,
  PetHairLevel,
  FormErrors,
} from "@/types/booking";
import { stepSchemas, zodErrorsToFormErrors } from "@/lib/validation";

const INITIAL_FORM_DATA: BookingFormData = {
  serviceType: ServiceType.REGULAR,
  frequency: CleaningFrequency.ONE_TIME,
  squareFootage: 0,
  bedrooms: 1,
  bathrooms: 1,
  kitchens: 1,
  windows: 0,
  petHairLevel: PetHairLevel.NONE,
  hasBasement: false,
  blindsWindows: 0,
  hasLaundryRoom: false,
  staircases: 0,
  bedsheetChanges: 0,
  cleanFridge: false,
  cleanOven: false,
  furnitureCleaning: {
    oneSeater: 0,
    twoSeater: 0,
    threeSeater: 0,
    chair: 0,
  },
  selectedDate: null,
  name: "",
  email: "",
  phone: "",
  address: "",
  parking: "",
  accessDetails: "",
  additionalNotes: "",
  isWithinCalgary: true,
  requiresTravelFee: false,
  termsAccepted: false,
};

export function useBookingForm() {
  const [currentStep, setCurrentStep] = useState<BookingStep>(
    BookingStep.SERVICE_DETAILS
  );
  const [formData, setFormData] = useState<BookingFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = useCallback(
    <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field as string]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[field as string];
          return newErrors;
        });
      }
    },
    [errors]
  );

  const validateCurrentStep = useCallback((): boolean => {
    const result = stepSchemas[currentStep].safeParse(formData);
    if (result.success) {
      setErrors({});
      return true;
    }
    setErrors(zodErrorsToFormErrors(result.error));
    return false;
  }, [currentStep, formData]);

  const nextStep = useCallback(() => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, BookingStep.REVIEW));
    }
  }, [validateCurrentStep]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, BookingStep.SERVICE_DETAILS));
    setErrors({});
  }, []);

  const jumpToStep = useCallback((step: BookingStep) => {
    setCurrentStep(step);
    setErrors({});
  }, []);

  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setCurrentStep(BookingStep.SERVICE_DETAILS);
    setErrors({});
  }, []);

  return {
    currentStep,
    formData,
    errors,
    updateField,
    nextStep,
    prevStep,
    jumpToStep,
    resetForm,
    validateCurrentStep,
  };
}
