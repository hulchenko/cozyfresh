"use client";

import {
  BookingFormData,
  ServiceType,
  PetHairLevel,
  FormErrors,
} from "@/types/booking";
import { Stepper } from "../Stepper";
import { ErrorMessage } from "../ErrorMessage";
import { FORM_FIELD } from "@/lib/styles";

interface ServiceDetailsStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

export function ServiceDetailsStep({
  formData,
  errors,
  updateField,
}: ServiceDetailsStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Property & Service Details
        </h2>
        <p className="text-muted-foreground text-sm">
          Tell us about your property and cleaning needs
        </p>
      </div>

      {/* Service Type */}
      <div>
        <label
          htmlFor="serviceType"
          className="block text-foreground font-medium text-sm mb-2"
        >
          Service Type *
        </label>
        <select
          id="serviceType"
          value={formData.serviceType}
          onChange={(e) =>
            updateField("serviceType", e.target.value as ServiceType)
          }
          className={FORM_FIELD.select}
        >
          <option value={ServiceType.REGULAR}>Regular Clean / AirBnb</option>
          <option value={ServiceType.DEEP_CLEAN}>Deep Clean / Move Out</option>
        </select>
        <ErrorMessage message={errors.serviceType} />
      </div>

      {/* Square Footage */}
      <div>
        <label
          htmlFor="squareFootage"
          className="block text-foreground font-medium text-sm mb-2"
        >
          Approximate Square Footage *
        </label>
        <input
          id="squareFootage"
          type="number"
          value={formData.squareFootage || ""}
          onChange={(e) =>
            updateField("squareFootage", parseInt(e.target.value) || 0)
          }
          placeholder="e.g., 1500"
          min="0"
          className={FORM_FIELD.input}
        />
        <ErrorMessage message={errors.squareFootage} />
      </div>

      {/* Property Layout */}
      <div className="bg-card/50 border border-border rounded-xl p-5">
        <h3 className="text-lg font-semibold text-foreground mb-3">
          Property Layout
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Stepper
              label="Bedrooms *"
              value={formData.bedrooms}
              onChange={(value) => updateField("bedrooms", value)}
              min={1}
              max={20}
            />
            <ErrorMessage message={errors.bedrooms} />
          </div>

          <div>
            <Stepper
              label="Bathrooms *"
              value={formData.bathrooms}
              onChange={(value) => updateField("bathrooms", value)}
              min={1}
              max={20}
            />
            <ErrorMessage message={errors.bathrooms} />
          </div>

          <div>
            <Stepper
              label="Kitchens *"
              value={formData.kitchens}
              onChange={(value) => updateField("kitchens", value)}
              min={1}
              max={10}
            />
            <ErrorMessage message={errors.kitchens} />
          </div>

          <div>
            <Stepper
              label="Windows (optional)"
              value={formData.windows}
              onChange={(value) => updateField("windows", value)}
              min={0}
              max={50}
            />
          </div>
        </div>
      </div>

      {/* Pet Hair Level */}
      <div>
        <label
          htmlFor="petHairLevel"
          className="block text-foreground font-medium text-sm mb-2"
        >
          Pet Hair Level *
        </label>
        <select
          id="petHairLevel"
          value={formData.petHairLevel}
          onChange={(e) =>
            updateField("petHairLevel", e.target.value as PetHairLevel)
          }
          className={FORM_FIELD.select}
        >
          <option value={PetHairLevel.NONE}>No pets</option>
          <option value={PetHairLevel.LIGHT}>Light pet hair</option>
          <option value={PetHairLevel.MODERATE}>Moderate pet hair</option>
          <option value={PetHairLevel.HEAVY}>Heavy pet hair</option>
        </select>
        <ErrorMessage message={errors.petHairLevel} />
      </div>
    </div>
  );
}
