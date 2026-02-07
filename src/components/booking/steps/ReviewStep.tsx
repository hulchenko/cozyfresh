"use client";

import { BookingFormData, BookingStep, FormErrors } from "@/types/booking";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import { PriceBreakdown } from "../PriceBreakdown";
import { ErrorMessage } from "../ErrorMessage";
import { Edit2 } from "lucide-react";

interface ReviewStepProps {
  formData: BookingFormData;
  jumpToStep: (step: BookingStep) => void;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
  errors: FormErrors;
}

export function ReviewStep({
  formData,
  jumpToStep,
  updateField,
  errors,
}: ReviewStepProps) {
  const pricing = calculateBookingPrice(formData);

  const getServiceTypeName = (type: string) => {
    const names: Record<string, string> = {
      regular: "Regular Clean / AirBnb",
      "deep-clean": "Deep Clean / Move Out",
    };
    return names[type] || type;
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "Not selected";
    return date.toLocaleDateString("en-CA", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const hasAdditionalAreas =
    formData.hasBasement || formData.hasLaundryRoom || formData.staircases > 0;
  const hasCheckboxAddOns = formData.hasCeilingFans;
  const hasApplianceCleaning = formData.cleanFridge || formData.cleanOven;
  const hasOtherServices =
    formData.blindsWindows > 0 || formData.bedsheetChanges > 0;
  const hasUpholsteryCleaning =
    formData.furnitureCleaning.oneSeater > 0 ||
    formData.furnitureCleaning.twoSeater > 0 ||
    formData.furnitureCleaning.threeSeater > 0 ||
    formData.furnitureCleaning.chair > 0;
  const hasAnyAddOns =
    hasAdditionalAreas ||
    hasCheckboxAddOns ||
    hasApplianceCleaning ||
    hasOtherServices ||
    hasUpholsteryCleaning;
  const hasAdditionalDetails = !!(
    formData.parking ||
    formData.accessDetails ||
    formData.additionalNotes
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-light-text mb-1">
          Review Your Booking
        </h2>
        <p className="text-light-muted">
          Please review all details before confirming
        </p>
      </div>

      {/* Service Details */}
      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">
            Service Details
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.SERVICE_DETAILS)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Service Type:</dt>
            <dd className="text-light-text font-medium">
              {getServiceTypeName(formData.serviceType)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Square Footage:</dt>
            <dd className="text-light-text font-medium">
              {formData.squareFootage} sq ft
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Bedrooms:</dt>
            <dd className="text-light-text font-medium">{formData.bedrooms}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Bathrooms:</dt>
            <dd className="text-light-text font-medium">
              {formData.bathrooms}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Kitchens:</dt>
            <dd className="text-light-text font-medium">{formData.kitchens}</dd>
          </div>
          {formData.windows > 0 && (
            <div className="flex justify-between">
              <dt className="text-light-muted">Windows:</dt>
              <dd className="text-light-text font-medium">
                {formData.windows}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-light-muted">Pet Hair Level:</dt>
            <dd className="text-light-text font-medium capitalize">
              {formData.petHairLevel}
            </dd>
          </div>
        </dl>
      </div>

      {hasAnyAddOns && (
        <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-light-text">
              Add-Ons & Extras
            </h3>
            <button
              type="button"
              onClick={() => jumpToStep(BookingStep.ADD_ONS)}
              className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
          </div>
          <dl className="space-y-2">
            {hasAdditionalAreas && (
              <>
                {formData.hasBasement && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Basement:</dt>
                    <dd className="text-light-text font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.hasLaundryRoom && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Laundry Room:</dt>
                    <dd className="text-light-text font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.staircases > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Staircases:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.staircases}
                    </dd>
                  </div>
                )}
              </>
            )}

            {hasCheckboxAddOns && (
              <div className="flex justify-between">
                <dt className="text-light-muted">Ceiling Fans:</dt>
                <dd className="text-light-text font-medium">✓ Included</dd>
              </div>
            )}

            {hasApplianceCleaning && (
              <>
                {formData.cleanFridge && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Fridge Deep Clean:</dt>
                    <dd className="text-light-text font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.cleanOven && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Oven Deep Clean:</dt>
                    <dd className="text-light-text font-medium">✓ Included</dd>
                  </div>
                )}
              </>
            )}

            {hasOtherServices && (
              <>
                {formData.blindsWindows > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Blinds/Curtains:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.blindsWindows}
                    </dd>
                  </div>
                )}
                {formData.bedsheetChanges > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Bedsheet Changes:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.bedsheetChanges}
                    </dd>
                  </div>
                )}
              </>
            )}

            {hasUpholsteryCleaning && (
              <>
                {formData.furnitureCleaning.oneSeater > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">1-Seater:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.furnitureCleaning.oneSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.twoSeater > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">2-Seater:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.furnitureCleaning.twoSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.threeSeater > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">3-Seater:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.furnitureCleaning.threeSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.chair > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-light-muted">Chair:</dt>
                    <dd className="text-light-text font-medium">
                      {formData.furnitureCleaning.chair}
                    </dd>
                  </div>
                )}
              </>
            )}
          </dl>
        </div>
      )}

      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">
            Booking Date
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.DATE_TIME)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Date:</dt>
            <dd className="text-light-text font-medium">
              {formatDate(formData.selectedDate)}
            </dd>
          </div>
        </dl>
        <p className="text-light-muted text-xs mt-3 pt-3 border-t border-dark-border">
          We&apos;ll contact you to confirm the exact time after your booking.
        </p>
      </div>

      <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-light-text">
            Contact Information
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.CONTACT)}
            className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-light-muted">Name:</dt>
            <dd className="text-light-text font-medium">{formData.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Email:</dt>
            <dd className="text-light-text font-medium">{formData.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Phone:</dt>
            <dd className="text-light-text font-medium">{formData.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-light-muted">Address:</dt>
            <dd className="text-light-text font-medium">{formData.address}</dd>
          </div>
        </dl>
      </div>

      {hasAdditionalDetails && (
        <div className="bg-dark-surface border border-dark-border rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-light-text">
              Additional Details
            </h3>
            <button
              type="button"
              onClick={() => jumpToStep(BookingStep.CONTACT)}
              className="flex items-center gap-2 text-neon-mint-500 hover:text-neon-mint-400 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
          </div>
          <dl className="space-y-3">
            {formData.parking && (
              <div>
                <dt className="text-light-muted text-sm mb-1">
                  Parking Instructions:
                </dt>
                <dd className="text-light-text">{formData.parking}</dd>
              </div>
            )}
            {formData.accessDetails && (
              <div>
                <dt className="text-light-muted text-sm mb-1">
                  Access Details:
                </dt>
                <dd className="text-light-text">{formData.accessDetails}</dd>
              </div>
            )}
            {formData.additionalNotes && (
              <div>
                <dt className="text-light-muted text-sm mb-1">
                  Additional Notes:
                </dt>
                <dd className="text-light-text">{formData.additionalNotes}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <PriceBreakdown breakdown={pricing} />

      <label className="flex items-start gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={formData.termsAccepted}
          onChange={(e) => updateField("termsAccepted", e.target.checked)}
          className="w-5 h-5 mt-0.5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
        />
        <span className="text-light-text text-sm">
          I agree to the&nbsp;
          <a
            href="/terms"
            target="_blank"
            className="text-neon-mint-500 hover:underline"
          >
            Terms of Service
          </a>
          &nbsp; and&nbsp;
          <a
            href="/privacy"
            target="_blank"
            className="text-neon-mint-500 hover:underline"
          >
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <ErrorMessage message={errors.termsAccepted} />
    </div>
  );
}
