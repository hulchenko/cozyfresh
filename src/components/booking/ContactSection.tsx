"use client";

import { BookingFormData, FormErrors } from "@/types/booking";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { LIMITS, formatPhoneNumber } from "@/lib/validation";

interface ContactSectionProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

export function ContactSection({
  formData,
  errors,
  updateField,
}: ContactSectionProps) {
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
          className="mt-1 px-0.5 text-xs text-muted-foreground"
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
