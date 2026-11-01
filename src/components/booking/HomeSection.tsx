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
import { IconCircle } from "@/components/booking/IconCircle";
import { ErrorMessage } from "@/components/booking/ErrorMessage";
import { Stepper } from "@/components/booking/Stepper";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  CITY_LABELS,
  HOME_SIZE_OPTIONS,
  PRICING_DISPLAY,
  travelFeeDollars,
} from "@/lib/pricing-config";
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
  const cityName = CITY_LABELS[formData.city];
  const cityFee =
    travelFeeDollars(formData.city) === 0
      ? `No travel fee in ${cityName}.`
      : `${PRICING_DISPLAY.travelFee} travel fee for ${cityName}.`;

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
        <p className="mt-1.5 px-0.5 text-sm text-muted-foreground">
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
        <div className="divide-y divide-border rounded-lg border border-border bg-card px-3">
          <Stepper
            tone="accent"
            label="Bedrooms"
            value={formData.bedrooms}
            onChange={(value) => updateField("bedrooms", value)}
            max={20}
          />
          <Stepper
            tone="accent"
            label="Bathrooms"
            value={formData.bathrooms}
            onChange={(value) => updateField("bathrooms", value)}
            max={20}
          />
          <Stepper
            tone="accent"
            label="Kitchens"
            value={formData.kitchens}
            onChange={(value) => updateField("kitchens", value)}
            max={10}
          />
        </div>
        <ErrorMessage message={errors.rooms} />
      </div>

      <div>
        <Select
          id="city"
          aria-label="City"
          aria-describedby={errors.city ? "city-fee city-error" : "city-fee"}
          aria-invalid={errors.city ? true : undefined}
          value={formData.city}
          onChange={(e) => updateField("city", e.target.value as City)}
          className="h-12 py-0 pl-3 text-base font-semibold"
        >
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {CITY_LABELS[city]}
            </option>
          ))}
        </Select>
        <p
          id="city-fee"
          className="mt-1.5 px-0.5 text-sm text-muted-foreground"
        >
          {cityFee}
        </p>
        {errors.city && (
          <p
            id="city-error"
            role="alert"
            className="mt-1 text-[13px] text-destructive"
          >
            {errors.city}
          </p>
        )}
      </div>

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
        <span className="block text-base font-semibold text-foreground">
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
            {count}
          </span>
        )}
        <IconCircle>
          {count > 0 ? <ChevronRight aria-hidden /> : <Plus aria-hidden />}
        </IconCircle>
      </span>
    </button>
  );
}
