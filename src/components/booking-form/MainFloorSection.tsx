"use client";

import { ChoiceGroup } from "@/components/booking-form/ChoiceGroup";
import { ErrorMessage } from "@/components/booking-form/ErrorMessage";
import { ToggleTile } from "@/components/booking-form/ToggleTile";
import { MAIN_FLOOR_LABELS } from "@/lib/booking-wording";
import {
  chooseMainFloor,
  toggleMainFloorArea,
  type MainFloorState,
} from "@/lib/main-floor";
import { MainFloorArea, MainFloorChoice } from "@/types/booking";

const AREAS = Object.values(MainFloorArea).map((value) => ({
  value,
  label: MAIN_FLOOR_LABELS[value],
}));

// On a phone the whole floor has a row to itself and the other two share one.
const CHOICES = [
  {
    value: MainFloorChoice.WHOLE,
    label: "Whole main floor",
    description:
      "Kitchen, living room, dining room, pantry, entrance and hallways",
    className: "col-span-2 sm:col-span-1",
  },
  {
    value: MainFloorChoice.PICK,
    label: "Pick areas",
    description: "Only the areas you need",
  },
  {
    value: MainFloorChoice.SKIP,
    label: "Skip main floor",
    description: "Not included in this visit",
  },
];

interface MainFloorSectionProps extends MainFloorState {
  onChange: (state: MainFloorState) => void;
  error?: string;
}

/** The main floor is one block: all of it, only some areas, or none. */
export function MainFloorSection({
  choice,
  areas,
  onChange,
  error,
}: MainFloorSectionProps) {
  return (
    <div>
      <div className="space-y-2 rounded-lg border border-border bg-card p-3">
        <div className="flex items-center justify-between gap-2">
          <p aria-hidden className="text-sm font-semibold text-foreground">
            Main floor
          </p>
          {choice === null && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
              Required
            </span>
          )}
        </div>
        <ChoiceGroup
          name="mainFloorChoice"
          legend="Main floor"
          value={choice}
          onChange={(next) => onChange(chooseMainFloor(next))}
          options={CHOICES}
          layout="cards"
          className="grid-cols-2 sm:grid-cols-3"
        />
        {choice === MainFloorChoice.PICK && (
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="sr-only">Main floor areas</legend>
            {AREAS.map(({ value, label }) => (
              <ToggleTile
                key={value}
                label={label}
                checked={areas.includes(value)}
                onChange={(checked) =>
                  onChange(
                    toggleMainFloorArea({ choice, areas }, value, checked)
                  )
                }
                className={
                  value === MainFloorArea.ENTRANCE_HALLWAYS
                    ? "col-span-2"
                    : undefined
                }
              />
            ))}
          </fieldset>
        )}
      </div>
      <ErrorMessage message={error} />
    </div>
  );
}
