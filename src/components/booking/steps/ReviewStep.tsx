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
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Review Your Booking
        </h2>
        <p className="text-muted-foreground">
          Please review all details before confirming
        </p>
      </div>

      {/* Service Details */}
      <div className="bg-card border border-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-foreground">
            Service Details
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.SERVICE_DETAILS)}
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Service Type:</dt>
            <dd className="text-foreground font-medium">
              {getServiceTypeName(formData.serviceType)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Square Footage:</dt>
            <dd className="text-foreground font-medium">
              {formData.squareFootage} sq ft
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Bedrooms:</dt>
            <dd className="text-foreground font-medium">{formData.bedrooms}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Bathrooms:</dt>
            <dd className="text-foreground font-medium">
              {formData.bathrooms}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Kitchens:</dt>
            <dd className="text-foreground font-medium">{formData.kitchens}</dd>
          </div>
          {formData.windows > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Windows:</dt>
              <dd className="text-foreground font-medium">
                {formData.windows}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Pet Hair Level:</dt>
            <dd className="text-foreground font-medium capitalize">
              {formData.petHairLevel}
            </dd>
          </div>
        </dl>
      </div>

      {hasAnyAddOns && (
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-foreground">
              Add-Ons & Extras
            </h3>
            <button
              type="button"
              onClick={() => jumpToStep(BookingStep.ADD_ONS)}
              className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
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
                    <dt className="text-muted-foreground">Basement:</dt>
                    <dd className="text-foreground font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.hasLaundryRoom && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Laundry Room:</dt>
                    <dd className="text-foreground font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.staircases > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Staircases:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.staircases}
                    </dd>
                  </div>
                )}
              </>
            )}

            {hasCheckboxAddOns && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Ceiling Fans:</dt>
                <dd className="text-foreground font-medium">✓ Included</dd>
              </div>
            )}

            {hasApplianceCleaning && (
              <>
                {formData.cleanFridge && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Fridge Deep Clean:</dt>
                    <dd className="text-foreground font-medium">✓ Included</dd>
                  </div>
                )}
                {formData.cleanOven && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Oven Deep Clean:</dt>
                    <dd className="text-foreground font-medium">✓ Included</dd>
                  </div>
                )}
              </>
            )}

            {hasOtherServices && (
              <>
                {formData.blindsWindows > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Blinds/Curtains:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.blindsWindows}
                    </dd>
                  </div>
                )}
                {formData.bedsheetChanges > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Bedsheet Changes:</dt>
                    <dd className="text-foreground font-medium">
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
                    <dt className="text-muted-foreground">1-Seater:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.furnitureCleaning.oneSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.twoSeater > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">2-Seater:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.furnitureCleaning.twoSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.threeSeater > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">3-Seater:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.furnitureCleaning.threeSeater}
                    </dd>
                  </div>
                )}
                {formData.furnitureCleaning.chair > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Chair:</dt>
                    <dd className="text-foreground font-medium">
                      {formData.furnitureCleaning.chair}
                    </dd>
                  </div>
                )}
              </>
            )}
          </dl>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-foreground">
            Booking Date
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.DATE_TIME)}
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Date:</dt>
            <dd className="text-foreground font-medium">
              {formatDate(formData.selectedDate)}
            </dd>
          </div>
        </dl>
        <p className="text-muted-foreground text-xs mt-3 pt-3 border-t border-border">
          We&apos;ll contact you to confirm the exact time after your booking.
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-foreground">
            Contact Information
          </h3>
          <button
            type="button"
            onClick={() => jumpToStep(BookingStep.CONTACT)}
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Name:</dt>
            <dd className="text-foreground font-medium">{formData.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Email:</dt>
            <dd className="text-foreground font-medium">{formData.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Phone:</dt>
            <dd className="text-foreground font-medium">{formData.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Address:</dt>
            <dd className="text-foreground font-medium">{formData.address}</dd>
          </div>
        </dl>
      </div>

      {hasAdditionalDetails && (
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-foreground">
              Additional Details
            </h3>
            <button
              type="button"
              onClick={() => jumpToStep(BookingStep.CONTACT)}
              className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
          </div>
          <dl className="space-y-3">
            {formData.parking && (
              <div>
                <dt className="text-muted-foreground text-sm mb-1">
                  Parking Instructions:
                </dt>
                <dd className="text-foreground">{formData.parking}</dd>
              </div>
            )}
            {formData.accessDetails && (
              <div>
                <dt className="text-muted-foreground text-sm mb-1">
                  Access Details:
                </dt>
                <dd className="text-foreground">{formData.accessDetails}</dd>
              </div>
            )}
            {formData.additionalNotes && (
              <div>
                <dt className="text-muted-foreground text-sm mb-1">
                  Additional Notes:
                </dt>
                <dd className="text-foreground">{formData.additionalNotes}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <PriceBreakdown breakdown={pricing} />

      <label className="flex items-start gap-3 p-3 bg-card border border-border rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={formData.termsAccepted}
          onChange={(e) => updateField("termsAccepted", e.target.checked)}
          className="w-5 h-5 mt-0.5 rounded border-border bg-muted text-primary focus:ring-primary focus:ring-offset-0"
        />
        <span className="text-foreground text-sm">
          I agree to the&nbsp;
          <a
            href="/terms"
            target="_blank"
            className="text-primary hover:underline"
          >
            Terms of Service
          </a>
          &nbsp; and&nbsp;
          <a
            href="/privacy"
            target="_blank"
            className="text-primary hover:underline"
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
