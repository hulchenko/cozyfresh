"use client";

import { BookingFormData, CITIES, FormErrors } from "@/types/booking";
import { Field } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CITY_LABELS,
  PRICING_DISPLAY,
  travelFeeDollars,
} from "@/lib/pricing-config";
import { LIMITS, formatPhoneNumber } from "@/lib/validation";
import type { UpdateField } from "@/types/booking";
import { Text } from "@/components/ui/text";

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
      <Field
        id="name"
        label="Your name *"
        error={errors.name}
        required
        maxLength={LIMITS.name}
        autoComplete="name"
        spellCheck={false}
        value={formData.name}
        onChange={(e) => updateField("name", e.target.value)}
      />

      <Field
        id="email"
        label="Email *"
        error={errors.email}
        hint="Your booking confirmation and updates go here."
        required
        type="email"
        inputMode="email"
        maxLength={LIMITS.email}
        autoComplete="email"
        spellCheck={false}
        value={formData.email}
        onChange={(e) => updateField("email", e.target.value)}
      />

      <Field
        id="phone"
        label="Phone *"
        error={errors.phone}
        required
        type="tel"
        inputMode="tel"
        maxLength={LIMITS.phone}
        autoComplete="tel"
        value={formData.phone}
        onChange={(e) =>
          updateField("phone", formatPhoneNumber(e.target.value))
        }
      />

      <div>
        <Select
          items={CITY_LABELS}
          value={formData.city}
          onValueChange={(city) => {
            if (city) updateField("city", city);
          }}
        >
          <SelectTrigger
            id="city"
            aria-label="City"
            aria-describedby={errors.city ? "city-fee city-error" : "city-fee"}
            aria-invalid={errors.city ? true : undefined}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((city) => (
              <SelectItem key={city} value={city}>
                {CITY_LABELS[city]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Text role="small" id="city-fee" className="mt-1.5 px-0.5">
          {cityFee}
        </Text>
        {errors.city && (
          <Text
            role="small"
            id="city-error"
            ariaRole="alert"
            className="mt-1 text-destructive"
          >
            {errors.city}
          </Text>
        )}
      </div>

      <Field
        id="address"
        label="Street address, with unit # if any *"
        error={errors.address}
        required
        maxLength={LIMITS.address}
        autoComplete="street-address"
        value={formData.address}
        onChange={(e) => updateField("address", e.target.value)}
      />

      {/* Honeypot: invisible to people and screen readers, bots fill it in. */}
      {/* eslint-disable-next-line no-restricted-syntax -- the field sits off screen so a bot can still fill it */}
      <div aria-hidden="true" className="absolute left-[-9999px]">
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
