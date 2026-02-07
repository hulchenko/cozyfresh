"use client";

import {
  BookingFormData,
  ServiceType,
  PetHairLevel,
  FormErrors,
} from "@/types/booking";
import { Stepper } from "../Stepper";
import { ErrorMessage } from "../ErrorMessage";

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
        <h2 className="text-2xl font-bold text-light-text mb-1">
          Property & Service Details
        </h2>
        <p className="text-light-muted text-sm">
          Tell us about your property and cleaning needs
        </p>
      </div>

      {/* Service Type */}
      <div>
        <label
          htmlFor="serviceType"
          className="block text-light-text font-medium text-sm mb-2"
        >
          Service Type *
        </label>
        <select
          id="serviceType"
          value={formData.serviceType}
          onChange={(e) =>
            updateField("serviceType", e.target.value as ServiceType)
          }
          className="w-full pl-4 pr-12 py-3 bg-dark-surface border border-dark-border rounded-lg text-light-text focus:border-neon-mint-500 focus:outline-none appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3cpath%20d%3D%22M7%207l3%203%203-3%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3c%2Fsvg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat"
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
          className="block text-light-text font-medium text-sm mb-2"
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
          className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none transition-colors"
        />
        <ErrorMessage message={errors.squareFootage} />
      </div>

      {/* Property Layout */}
      <div className="bg-dark-surface/50 border border-dark-border rounded-xl p-5">
        <h3 className="text-lg font-semibold text-light-text mb-3">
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
          className="block text-light-text font-medium text-sm mb-2"
        >
          Pet Hair Level *
        </label>
        <select
          id="petHairLevel"
          value={formData.petHairLevel}
          onChange={(e) =>
            updateField("petHairLevel", e.target.value as PetHairLevel)
          }
          className="w-full pl-4 pr-12 py-3 bg-dark-surface border border-dark-border rounded-lg text-light-text focus:border-neon-mint-500 focus:outline-none appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3cpath%20d%3D%22M7%207l3%203%203-3%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3c%2Fsvg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat"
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
