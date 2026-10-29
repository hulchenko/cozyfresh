"use client";

import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import {
  BookingFormData,
  CITIES,
  City,
  FormErrors,
  ServiceType,
} from "@/types/booking";
import { ChoiceGroup } from "@/components/booking/ChoiceGroup";
import { ErrorMessage } from "@/components/booking/ErrorMessage";
import { Stepper } from "@/components/booking/Stepper";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CITY_LABELS, HOME_SIZE_OPTIONS } from "@/lib/pricing-config";
import { LIMITS } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { UpdateField } from "@/hooks/useBookingForm";

const SERVICES = [
  {
    value: ServiceType.REGULAR,
    label: "Regular cleaning",
    description:
      "Weekly, bi-weekly, monthly, maintenance, or an Airbnb turnover",
  },
  {
    value: ServiceType.DEEP_CLEAN,
    label: "Deep clean",
    description:
      "First-time, not cleaned in a while, move-in/out, seasonal reset, post-renovation, or a big event",
  },
];

const HOME_SIZE_HINTS = ["Most condos & townhouses", "Most detached houses"];

interface HomeSectionProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: UpdateField;
  extrasCount: number;
  onOpenExtras: () => void;
}

export function HomeSection({
  formData,
  errors,
  updateField,
  extrasCount,
  onOpenExtras,
}: HomeSectionProps) {
  return (
    <div className="space-y-3">
      <div>
        <ChoiceGroup
          name="serviceType"
          legend="Type of cleaning"
          value={formData.serviceType}
          onChange={(value) => updateField("serviceType", value)}
          options={SERVICES}
          layout="cards"
          className="grid-cols-1 sm:grid-cols-2"
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Office or post-construction?{" "}
          <Link
            href="/#contact"
            className="text-primary underline underline-offset-2"
          >
            Get a quote &rarr;
          </Link>
        </p>
      </div>

      <ChoiceGroup
        name="squareFootage"
        legend="Home size"
        value={formData.squareFootage}
        onChange={(value) => updateField("squareFootage", value)}
        options={HOME_SIZE_OPTIONS.map(({ squareFootage, label }, index) => ({
          value: squareFootage,
          label,
          description: HOME_SIZE_HINTS[index],
        }))}
        className="grid-cols-1 min-[420px]:grid-cols-2"
      />

      <div data-invalid={errors.rooms ? "true" : undefined}>
        <div role="group" aria-label="Rooms" className="grid grid-cols-3 gap-2">
          <Stepper
            variant="stacked"
            label="Bedrooms"
            value={formData.bedrooms}
            onChange={(value) => updateField("bedrooms", value)}
            max={20}
          />
          <Stepper
            variant="stacked"
            label="Bathrooms"
            value={formData.bathrooms}
            onChange={(value) => updateField("bathrooms", value)}
            max={20}
          />
          <Stepper
            variant="stacked"
            label="Kitchens"
            value={formData.kitchens}
            onChange={(value) => updateField("kitchens", value)}
            max={10}
          />
        </div>
        <ErrorMessage message={errors.rooms} />
      </div>

      <FloatingField
        id="city"
        label="City · $50 travel fee outside Calgary"
        error={errors.city}
      >
        <Select
          id="city"
          value={formData.city}
          onChange={(e) => updateField("city", e.target.value as City)}
          className="h-11 pb-1 pl-3 pt-[18px] text-[15px] leading-5"
        >
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {CITY_LABELS[city]}
            </option>
          ))}
        </Select>
      </FloatingField>

      <FloatingField
        id="address"
        label="Street address, with unit # if any *"
        error={errors.address}
      >
        <Input
          className={FLOATING_INPUT_CLASS}
          id="address"
          maxLength={LIMITS.address}
          autoComplete="street-address"
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.address}
          aria-describedby={errors.address ? "address-error" : undefined}
          value={formData.address}
          onChange={(e) => updateField("address", e.target.value)}
        />
      </FloatingField>

      <OptionalButton
        title="Anything extra?"
        hint="Pets, fridge, oven, windows, upholstery"
        count={extrasCount}
        onClick={onOpenExtras}
      />
    </div>
  );
}

/** A dashed button that opens a dialog of optional fields. */
export function OptionalButton({
  title,
  hint,
  count,
  onClick,
  className,
}: {
  title: string;
  hint: string;
  count: number;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg border border-dashed border-muted-foreground/40 bg-card px-3 py-2.5 text-left transition-colors hover:border-primary",
        className
      )}
    >
      <span>
        <span className="block text-sm font-semibold text-foreground">
          {title}
        </span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
            {count}
          </span>
        )}
        <span className="flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
          {count > 0 ? (
            <ChevronRight className="size-4" aria-hidden />
          ) : (
            <Plus className="size-4" aria-hidden />
          )}
        </span>
      </span>
    </button>
  );
}
