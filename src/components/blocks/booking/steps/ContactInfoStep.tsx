"use client";

import { BookingFormData, FormErrors } from "@/types/booking";
import { ErrorMessage } from "../ErrorMessage";
import { formatPhoneNumber } from "@/lib/validation";
import { FORM_FIELD } from "@/lib/styles";

interface ContactInfoStepProps {
  formData: BookingFormData;
  errors: FormErrors;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

export function ContactInfoStep({
  formData,
  errors,
  updateField,
}: ContactInfoStepProps) {
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    updateField("phone", formatted);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-foreground">
          Contact Information
        </h2>
        <p className="text-sm text-muted-foreground">
          How should we reach you?
        </p>
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Full Name *
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => updateField("name", e.target.value)}
          placeholder="e.g. Alex Taylor"
          autoComplete="name"
          spellCheck={false}
          className={FORM_FIELD.input}
        />
        <ErrorMessage message={errors.name} />
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Email Address *
        </label>
        <input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="e.g. alex@example.com"
          autoComplete="email"
          spellCheck={false}
          className={FORM_FIELD.input}
        />
        <ErrorMessage message={errors.email} />
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Phone Number *
        </label>
        <input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={handlePhoneChange}
          placeholder="(403) 555-0123"
          className={FORM_FIELD.input}
        />
        <ErrorMessage message={errors.phone} />
      </div>

      {/* Address */}
      <div>
        <label
          htmlFor="address"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Property Address *
        </label>
        <input
          id="address"
          type="text"
          value={formData.address}
          onChange={(e) => updateField("address", e.target.value)}
          placeholder="123 Main St NE, Calgary, AB T2E 1A1"
          className={FORM_FIELD.input}
        />
        <ErrorMessage message={errors.address} />
      </div>

      {/* Optional Details Card */}
      <div className="space-y-4 rounded-xl border border-border bg-card/50 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          Additional Details (Optional)
        </h3>

        {/* Parking */}
        <div>
          <label
            htmlFor="parking"
            className="mb-3 block font-medium text-foreground"
          >
            Parking Instructions
          </label>
          <textarea
            id="parking"
            value={formData.parking}
            onChange={(e) => updateField("parking", e.target.value)}
            placeholder="e.g., Visitor parking in front, stall #5, street parking available"
            rows={3}
            className={FORM_FIELD.textarea}
          />
        </div>

        {/* Access Details */}
        <div>
          <label
            htmlFor="accessDetails"
            className="mb-3 block font-medium text-foreground"
          >
            Access Details
          </label>
          <textarea
            id="accessDetails"
            value={formData.accessDetails}
            onChange={(e) => updateField("accessDetails", e.target.value)}
            placeholder="e.g., Door code 1234, key under mat, buzzer #5"
            rows={3}
            className={FORM_FIELD.textarea}
          />
        </div>

        {/* Additional Notes */}
        <div>
          <label
            htmlFor="additionalNotes"
            className="mb-3 block font-medium text-foreground"
          >
            Additional Notes
          </label>
          <textarea
            id="additionalNotes"
            value={formData.additionalNotes}
            onChange={(e) => updateField("additionalNotes", e.target.value)}
            placeholder="e.g., Allergies, special requests, areas that need extra attention"
            rows={4}
            className={FORM_FIELD.textarea}
          />
        </div>
      </div>
    </div>
  );
}
