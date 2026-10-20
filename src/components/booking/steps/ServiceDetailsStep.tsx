"use client";

import Link from "next/link";
import {
  BookingFormData,
  ServiceType,
  PetHairLevel,
  FormErrors,
} from "@/types/booking";
import { Stepper } from "../Stepper";
import { ErrorMessage } from "../ErrorMessage";
import { Select } from "@/components/ui/select";
import { HOME_SIZE_OPTIONS } from "@/lib/pricing-config";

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
          Tell us about your home
        </h2>
        <p className="text-muted-foreground text-sm">
          A few quick questions, then pick your day. Your estimate updates as
          you go.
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
        <Select
          id="serviceType"
          value={formData.serviceType}
          onChange={(e) =>
            updateField("serviceType", e.target.value as ServiceType)
          }
        >
          <option value={ServiceType.REGULAR}>
            Regular cleaning (home or condo)
          </option>
          <option value={ServiceType.DEEP_CLEAN}>Deep cleaning</option>
          <option value={ServiceType.MOVE_IN_OUT}>Move-in / move-out</option>
          <option value={ServiceType.AIRBNB}>
            Airbnb / short-term rental turnover
          </option>
        </Select>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Office or post-construction?{" "}
          <Link
            href="/#contact"
            className="text-primary underline underline-offset-2"
          >
            Get a quote &rarr;
          </Link>
        </p>
        <ErrorMessage message={errors.serviceType} />
      </div>

      {/* Home Size */}
      <div>
        <label
          htmlFor="squareFootage"
          className="block text-foreground font-medium text-sm mb-2"
        >
          Home Size *
        </label>
        <Select
          id="squareFootage"
          value={formData.squareFootage || ""}
          onChange={(e) => updateField("squareFootage", Number(e.target.value))}
          className={
            formData.squareFootage ? undefined : "text-muted-foreground"
          }
        >
          <option value="" disabled>
            Choose your home size
          </option>
          {HOME_SIZE_OPTIONS.map((option) => (
            <option key={option.squareFootage} value={option.squareFootage}>
              {option.label}
            </option>
          ))}
        </Select>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Not sure? Most condos and townhouses are the smaller size, most
          detached houses the larger.
        </p>
        <ErrorMessage message={errors.squareFootage} />
      </div>

      {/* Property Layout */}
      <div className="bg-card/50 border border-border rounded-xl p-5">
        <h3 className="text-lg font-semibold text-foreground mb-3">
          Property Layout
        </h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div>
            <Stepper
              label="Bedrooms *"
              value={formData.bedrooms}
              onChange={(value) => updateField("bedrooms", value)}
              min={0}
              max={20}
            />
            <ErrorMessage message={errors.bedrooms} />
          </div>

          <div>
            <Stepper
              label="Bathrooms *"
              value={formData.bathrooms}
              onChange={(value) => updateField("bathrooms", value)}
              min={0}
              max={20}
            />
            <ErrorMessage message={errors.bathrooms} />
          </div>

          <div>
            <Stepper
              label="Kitchens *"
              value={formData.kitchens}
              onChange={(value) => updateField("kitchens", value)}
              min={0}
              max={10}
            />
            <ErrorMessage message={errors.kitchens} />
          </div>

          <div>
            <Stepper
              label="Interior windows (optional)"
              value={formData.windows}
              onChange={(value) => updateField("windows", value)}
              min={0}
              max={50}
            />
          </div>
        </div>
        <ErrorMessage message={errors.rooms} />
      </div>

      {/* Pet Hair Level */}
      <div>
        <label
          htmlFor="petHairLevel"
          className="block text-foreground font-medium text-sm mb-2"
        >
          Pet Hair Level *
        </label>
        <Select
          id="petHairLevel"
          value={formData.petHairLevel}
          onChange={(e) =>
            updateField("petHairLevel", e.target.value as PetHairLevel)
          }
        >
          <option value={PetHairLevel.NONE}>No pets</option>
          <option value={PetHairLevel.LIGHT}>Light pet hair</option>
          <option value={PetHairLevel.MODERATE}>Moderate pet hair</option>
          <option value={PetHairLevel.HEAVY}>Heavy pet hair</option>
        </Select>
        <ErrorMessage message={errors.petHairLevel} />
      </div>
    </div>
  );
}
