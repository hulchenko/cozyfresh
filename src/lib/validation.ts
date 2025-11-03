import { BookingFormData, BookingStep, FormErrors } from '@/types/booking';
import { z } from 'zod';

// Contact form validation schema
export const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export type ContactInput = z.infer<typeof contactSchema>;

// Booking form validation
export function validateStep(step: BookingStep, formData: BookingFormData): FormErrors {
  const errors: FormErrors = {};

  switch (step) {
    case BookingStep.SERVICE_DETAILS:
      if (!formData.serviceType) {
        errors.serviceType = 'Please select a service type';
      }
      if (!formData.squareFootage || formData.squareFootage < 1) {
        errors.squareFootage = 'Please enter approximate square footage';
      }
      if (!formData.bedrooms || formData.bedrooms < 1) {
        errors.bedrooms = 'Please enter number of bedrooms';
      }
      if (!formData.bathrooms || formData.bathrooms < 1) {
        errors.bathrooms = 'Please enter number of bathrooms';
      }
      if (!formData.kitchens || formData.kitchens < 1) {
        errors.kitchens = 'Please enter number of kitchens';
      }
      if (!formData.petHairLevel) {
        errors.petHairLevel = 'Please select pet hair level';
      }
      break;

    case BookingStep.ADD_ONS:
      // All optional, no validation needed
      break;

    case BookingStep.DATE_TIME:
      if (!formData.selectedDate) {
        errors.selectedDate = 'Please select a date';
      }
      if (!formData.selectedTime) {
        errors.selectedTime = 'Please select a time';
      }
      break;

    case BookingStep.CONTACT:
      if (!formData.name || formData.name.trim().length < 2) {
        errors.name = 'Please enter your full name';
      }
      if (!formData.email || !isValidEmail(formData.email)) {
        errors.email = 'Please enter a valid email address';
      }
      if (!formData.phone || !isValidPhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!formData.address || formData.address.trim().length < 5) {
        errors.address = 'Please enter your property address';
      }
      break;

    case BookingStep.REVIEW:
      if (!formData.termsAccepted) {
        errors.termsAccepted = 'Please accept the terms and conditions';
      }
      break;
  }

  return errors;
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 10;
}

export function formatPhoneNumber(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length === 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
  }
  if (digitsOnly.length === 11 && digitsOnly[0] === '1') {
    return `+1 (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7)}`;
  }
  return phone;
}
