"use client";

import { BookingFormData, CITIES, City, FormErrors } from "@/types/booking";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  CITY_LABELS,
  PRICING_DISPLAY,
  travelFeeDollars,
} from "@/lib/pricing-config";
import { LIMITS, formatPhoneNumber } from "@/lib/validation";
import type { UpdateField } from "@/hooks/useBookingForm";

interface ContactSectionProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: UpdateField;
}

export function ContactSection({
  formData,
  errors,
  updateField,
}: ContactSectionProps) {
  const cityName = CITY_LABELS[formData.city];
  const cityFee =
    travelFeeDollars(formData.city) === 0
      ? `No travel fee in ${cityName}.`
      : `${PRICING_DISPLAY.travelFee} travel fee for ${cityName}.`;

  return (
    <div className="space-y-3">
      <FloatingField id="name" label="Your name *" error={errors.name}>
        <Input
          className={FLOATING_INPUT_CLASS}
          id="name"
          maxLength={LIMITS.name}
          autoComplete="name"
          spellCheck={false}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          value={formData.name}
          onChange={(e) => updateField("name", e.target.value)}
        />
      </FloatingField>

      <div>
        <FloatingField id="email" label="Email *" error={errors.email}>
          <Input
            className={FLOATING_INPUT_CLASS}
            id="email"
            maxLength={LIMITS.email}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder=" "
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : "email-hint"}
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
          />
        </FloatingField>
        <p
          id="email-hint"
          className="mt-1 px-0.5 text-sm text-muted-foreground"
        >
          Your booking confirmation and updates go here.
        </p>
      </div>

      <FloatingField id="phone" label="Phone *" error={errors.phone}>
        <Input
          className={FLOATING_INPUT_CLASS}
          id="phone"
          maxLength={LIMITS.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          value={formData.phone}
          onChange={(e) =>
            updateField("phone", formatPhoneNumber(e.target.value))
          }
        />
      </FloatingField>

      <div>
        <Select
          id="city"
          aria-label="City"
          aria-describedby={errors.city ? "city-fee city-error" : "city-fee"}
          aria-invalid={errors.city ? true : undefined}
          value={formData.city}
          onChange={(e) => updateField("city", e.target.value as City)}
          className="h-12 py-0 pl-3 text-base md:text-[15px]"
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

      {/* Honeypot: invisible to people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website ?? ""}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>
    </div>
  );
}
