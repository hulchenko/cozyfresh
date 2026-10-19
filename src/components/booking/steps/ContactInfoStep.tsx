"use client";

import { BookingFormData, FormErrors } from "@/types/booking";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatPhoneNumber } from "@/lib/validation";
import { cn } from "@/lib/utils";

interface ContactInfoStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

const OPTIONAL_NOTES = [
  { field: "parking", label: "Parking, e.g. visitor P1 or street (optional)" },
  {
    field: "accessDetails",
    label: "Access, e.g. buzzer, fob or door code (optional)",
  },
  {
    field: "additionalNotes",
    label: "Allergies, preferences, anything else? (optional)",
  },
] as const;

export function ContactInfoStep({
  formData,
  errors,
  updateField,
}: ContactInfoStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Where should we come?
        </h2>
        <p className="text-muted-foreground text-sm">
          Natalia or Olena will reach out to confirm.
        </p>
      </div>

      <div className="space-y-3">
        <FloatingField id="name" label="Full name *" error={errors.name}>
          <Input
            className={FLOATING_INPUT_CLASS}
            id="name"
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

        <FloatingField id="email" label="Email *" error={errors.email}>
          <Input
            className={FLOATING_INPUT_CLASS}
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder=" "
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
          />
        </FloatingField>

        <FloatingField id="phone" label="Phone *" error={errors.phone}>
          <Input
            className={FLOATING_INPUT_CLASS}
            id="phone"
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

        <FloatingField
          id="address"
          label="Property address *"
          error={errors.address}
        >
          <Input
            className={FLOATING_INPUT_CLASS}
            id="address"
            autoComplete="street-address"
            placeholder=" "
            aria-required="true"
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "address-error" : undefined}
            value={formData.address}
            onChange={(e) => updateField("address", e.target.value)}
          />
        </FloatingField>

        {OPTIONAL_NOTES.map(({ field, label }) => (
          <FloatingField key={field} id={field} label={label}>
            <Textarea
              className={cn(FLOATING_INPUT_CLASS, "h-auto pt-6")}
              id={field}
              rows={2}
              placeholder=" "
              value={formData[field]}
              onChange={(e) => updateField(field, e.target.value)}
            />
          </FloatingField>
        ))}
      </div>
    </div>
  );
}
