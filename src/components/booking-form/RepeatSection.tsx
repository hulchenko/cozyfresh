"use client";

import { ChoiceGroup } from "@/components/booking-form/ChoiceGroup";
import { FREQUENCY_LABELS } from "@/lib/booking-wording";
import { CleaningFrequency } from "@/types/booking";

const FREQUENCY_OPTIONS = Object.values(CleaningFrequency).map((value) => ({
  value,
  label: FREQUENCY_LABELS[value],
}));

interface RepeatSectionProps {
  frequency: CleaningFrequency;
  onChange: (frequency: CleaningFrequency) => void;
}

/** How often the customer wants this cleaning; the cleaner reads it in the booking email. */
export function RepeatSection({ frequency, onChange }: RepeatSectionProps) {
  return (
    <div>
      <p
        className="mb-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground"
        aria-hidden
      >
        Repeat this visit
      </p>
      <ChoiceGroup
        name="frequency"
        legend="Repeat this visit"
        value={frequency}
        onChange={onChange}
        options={FREQUENCY_OPTIONS}
        className="grid-cols-2 sm:grid-cols-4"
      />
    </div>
  );
}
