"use client";

import { ChoiceGroup } from "@/components/ui/choice";
import { FREQUENCY_LABELS } from "@/lib/booking-wording";
import { CleaningFrequency } from "@/types/booking";
import { Text } from "@/components/ui/text";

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
      <Text
        role="badge"
        as="p"
        className="mb-1.5 font-bold uppercase tracking-wide text-muted-foreground"
        aria-hidden
      >
        Repeat this visit
      </Text>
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
