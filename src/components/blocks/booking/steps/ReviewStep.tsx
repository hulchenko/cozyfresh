"use client";

import { ReactNode } from "react";
import { BookingFormData, BookingStep, FormErrors } from "@/types/booking";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import { PriceBreakdown } from "../PriceBreakdown";
import { ErrorMessage } from "../ErrorMessage";
import { SurfaceCard } from "@/components/ui/surface-card";
import { SummaryRow } from "@/components/ui/summary-row";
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

function ReviewSection({
  title,
  editStep,
  jumpToStep,
  children,
}: {
  title: string;
  editStep: BookingStep;
  jumpToStep: (step: BookingStep) => void;
  children: ReactNode;
}) {
  return (
    <SurfaceCard className="p-5">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <button
          type="button"
          onClick={() => jumpToStep(editStep)}
          className="flex items-center gap-2 text-primary hover:text-primary transition-colors"
        >
          <Edit2 className="w-4 h-4" />
          Edit
        </button>
      </div>
      {children}
    </SurfaceCard>
  );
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
      <ReviewSection
        title="Service Details"
        editStep={BookingStep.SERVICE_DETAILS}
        jumpToStep={jumpToStep}
      >
        <dl className="space-y-2">
          <SummaryRow
            label="Service Type:"
            value={getServiceTypeName(formData.serviceType)}
          />
          <SummaryRow
            label="Square Footage:"
            value={`${formData.squareFootage} sq ft`}
          />
          <SummaryRow label="Bedrooms:" value={formData.bedrooms} />
          <SummaryRow label="Bathrooms:" value={formData.bathrooms} />
          <SummaryRow label="Kitchens:" value={formData.kitchens} />
          {formData.windows > 0 && (
            <SummaryRow label="Windows:" value={formData.windows} />
          )}
          <SummaryRow
            label="Pet Hair Level:"
            value={
              <span className="capitalize">{formData.petHairLevel}</span>
            }
          />
        </dl>
      </ReviewSection>

      {hasAnyAddOns && (
        <ReviewSection
          title="Add-Ons & Extras"
          editStep={BookingStep.ADD_ONS}
          jumpToStep={jumpToStep}
        >
          <dl className="space-y-2">
            {hasAdditionalAreas && (
              <>
                {formData.hasBasement && (
                  <SummaryRow label="Basement:" value="✓ Included" />
                )}
                {formData.hasLaundryRoom && (
                  <SummaryRow label="Laundry Room:" value="✓ Included" />
                )}
                {formData.staircases > 0 && (
                  <SummaryRow
                    label="Staircases:"
                    value={formData.staircases}
                  />
                )}
              </>
            )}

            {hasCheckboxAddOns && (
              <SummaryRow label="Ceiling Fans:" value="✓ Included" />
            )}

            {hasApplianceCleaning && (
              <>
                {formData.cleanFridge && (
                  <SummaryRow
                    label="Fridge Deep Clean:"
                    value="✓ Included"
                  />
                )}
                {formData.cleanOven && (
                  <SummaryRow label="Oven Deep Clean:" value="✓ Included" />
                )}
              </>
            )}

            {hasOtherServices && (
              <>
                {formData.blindsWindows > 0 && (
                  <SummaryRow
                    label="Blinds/Curtains:"
                    value={formData.blindsWindows}
                  />
                )}
                {formData.bedsheetChanges > 0 && (
                  <SummaryRow
                    label="Bedsheet Changes:"
                    value={formData.bedsheetChanges}
                  />
                )}
              </>
            )}

            {hasUpholsteryCleaning && (
              <>
                {formData.furnitureCleaning.oneSeater > 0 && (
                  <SummaryRow
                    label="1-Seater:"
                    value={formData.furnitureCleaning.oneSeater}
                  />
                )}
                {formData.furnitureCleaning.twoSeater > 0 && (
                  <SummaryRow
                    label="2-Seater:"
                    value={formData.furnitureCleaning.twoSeater}
                  />
                )}
                {formData.furnitureCleaning.threeSeater > 0 && (
                  <SummaryRow
                    label="3-Seater:"
                    value={formData.furnitureCleaning.threeSeater}
                  />
                )}
                {formData.furnitureCleaning.chair > 0 && (
                  <SummaryRow
                    label="Chair:"
                    value={formData.furnitureCleaning.chair}
                  />
                )}
              </>
            )}
          </dl>
        </ReviewSection>
      )}

      <ReviewSection
        title="Booking Date"
        editStep={BookingStep.DATE_TIME}
        jumpToStep={jumpToStep}
      >
        <dl className="space-y-2">
          <SummaryRow label="Date:" value={formatDate(formData.selectedDate)} />
        </dl>
        <p className="text-muted-foreground text-xs mt-3 pt-3 border-t border-border">
          We&apos;ll contact you to confirm the exact time after your booking.
        </p>
      </ReviewSection>

      <ReviewSection
        title="Contact Information"
        editStep={BookingStep.CONTACT}
        jumpToStep={jumpToStep}
      >
        <dl className="space-y-2">
          <SummaryRow label="Name:" value={formData.name} />
          <SummaryRow label="Email:" value={formData.email} />
          <SummaryRow label="Phone:" value={formData.phone} />
          <SummaryRow label="Address:" value={formData.address} />
        </dl>
      </ReviewSection>

      {hasAdditionalDetails && (
        <ReviewSection
          title="Additional Details"
          editStep={BookingStep.CONTACT}
          jumpToStep={jumpToStep}
        >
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
                <dd className="text-foreground">
                  {formData.additionalNotes}
                </dd>
              </div>
            )}
          </dl>
        </ReviewSection>
      )}

      <PriceBreakdown breakdown={pricing} />

      <label className="flex items-start gap-3 p-3 bg-card border border-border rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={formData.termsAccepted}
          onChange={(e) => updateField("termsAccepted", e.target.checked)}
          className="w-5 h-5 mt-0.5 rounded border-border bg-popover text-primary focus:ring-primary focus:ring-offset-0"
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
