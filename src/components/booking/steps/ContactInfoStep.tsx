"use client";

import { BookingFormData, FormErrors } from "@/types/booking";
import { ErrorMessage } from "../ErrorMessage";
import { formatPhoneNumber } from "@/lib/validation";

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
        <h2 className="text-2xl font-bold text-light-text mb-1">
          Contact Information
        </h2>
        <p className="text-light-muted text-sm">How should we reach you?</p>
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="name"
          className="block text-light-text font-medium text-sm mb-2"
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
          className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none transition-colors"
        />
        <ErrorMessage message={errors.name} />
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="block text-light-text font-medium text-sm mb-2"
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
          className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none transition-colors"
        />
        <ErrorMessage message={errors.email} />
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="phone"
          className="block text-light-text font-medium text-sm mb-2"
        >
          Phone Number *
        </label>
        <input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={handlePhoneChange}
          placeholder="(403) 555-0123"
          className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none transition-colors"
        />
        <ErrorMessage message={errors.phone} />
      </div>

      {/* Address */}
      <div>
        <label
          htmlFor="address"
          className="block text-light-text font-medium text-sm mb-2"
        >
          Property Address *
        </label>
        <input
          id="address"
          type="text"
          value={formData.address}
          onChange={(e) => updateField("address", e.target.value)}
          placeholder="123 Main St NE, Calgary, AB T2E 1A1"
          className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none transition-colors"
        />
        <ErrorMessage message={errors.address} />
      </div>

      {/* Optional Details Card */}
      <div className="bg-dark-surface/50 border border-dark-border rounded-xl p-5 space-y-4">
        <h3 className="text-lg font-semibold text-light-text">
          Additional Details (Optional)
        </h3>

        {/* Parking */}
        <div>
          <label
            htmlFor="parking"
            className="block text-light-text font-medium mb-3"
          >
            Parking Instructions
          </label>
          <textarea
            id="parking"
            value={formData.parking}
            onChange={(e) => updateField("parking", e.target.value)}
            placeholder="e.g., Visitor parking in front, stall #5, street parking available"
            rows={3}
            className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none resize-none transition-colors"
          />
        </div>

        {/* Access Details */}
        <div>
          <label
            htmlFor="accessDetails"
            className="block text-light-text font-medium mb-3"
          >
            Access Details
          </label>
          <textarea
            id="accessDetails"
            value={formData.accessDetails}
            onChange={(e) => updateField("accessDetails", e.target.value)}
            placeholder="e.g., Door code 1234, key under mat, buzzer #5"
            rows={3}
            className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none resize-none transition-colors"
          />
        </div>

        {/* Additional Notes */}
        <div>
          <label
            htmlFor="additionalNotes"
            className="block text-light-text font-medium mb-3"
          >
            Additional Notes
          </label>
          <textarea
            id="additionalNotes"
            value={formData.additionalNotes}
            onChange={(e) => updateField("additionalNotes", e.target.value)}
            placeholder="e.g., Allergies, special requests, areas that need extra attention"
            rows={4}
            className="w-full px-4 py-3 text-base bg-dark-surface border border-dark-border rounded-lg text-light-text placeholder-light-subtle focus:border-neon-mint-500 focus:outline-none resize-none transition-colors"
          />
        </div>
      </div>
    </div>
  );
}
