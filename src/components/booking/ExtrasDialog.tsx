"use client";

import type { ReactNode } from "react";
import { BookingFormData, PetHairLevel } from "@/types/booking";
import { ChoiceGroup } from "@/components/booking/ChoiceGroup";
import type { UpdateField } from "@/hooks/useBookingForm";
import { GroupTitle } from "@/components/booking/GroupTitle";
import { ModalDialog } from "@/components/booking/ModalDialog";
import { Stepper } from "@/components/booking/Stepper";
import { formatCents } from "@/lib/pricing-calculator";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import { cn } from "@/lib/utils";

interface ExtrasDialogProps {
  open: boolean;
  onClose: () => void;
  formData: BookingFormData;
  updateField: UpdateField;
  subtotalCents: number;
}

const PET_OPTIONS = [
  { value: PetHairLevel.NONE, label: "No pets" },
  { value: PetHairLevel.LIGHT, label: "Light" },
  { value: PetHairLevel.MODERATE, label: "Moderate" },
  { value: PetHairLevel.HEAVY, label: "Heavy" },
];

const AREAS = [
  { field: "hasBasement", label: "Basement" },
  { field: "hasLaundryRoom", label: "Laundry room" },
  { field: "cleanFridge", label: "Fridge (deep clean)" },
  { field: "cleanOven", label: "Oven (deep clean)" },
] as const;

const price = (dollars: number) => `$${dollars}`;

export function ExtrasDialog({
  open,
  onClose,
  formData,
  updateField,
  subtotalCents,
}: ExtrasDialogProps) {
  const { furnitureCleaning: furniture } = formData;
  const setFurniture = (key: keyof typeof furniture, value: number) =>
    updateField("furnitureCleaning", { ...furniture, [key]: value });

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Anything extra?"
      description="Optional. Skip this if you just need the basics."
      footer={
        <>
          Estimate{" "}
          <strong className="text-primary">{formatCents(subtotalCents)}</strong>{" "}
          + GST
        </>
      }
    >
      <section>
        <GroupTitle>Pet hair</GroupTitle>
        <ChoiceGroup
          name="petHairLevel"
          legend="Pet hair"
          value={formData.petHairLevel}
          onChange={(value) => updateField("petHairLevel", value)}
          options={PET_OPTIONS}
          className="grid-cols-2 min-[480px]:grid-cols-4"
        />
      </section>

      <section>
        <GroupTitle>Extra areas</GroupTitle>
        <div className="grid grid-cols-2 gap-2">
          {AREAS.map(({ field, label }) => (
            <label
              key={field}
              className={cn(
                "flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary",
                formData[field]
                  ? "border-primary bg-primary/10 font-semibold text-primary"
                  : "border-border bg-card text-foreground hover:border-primary"
              )}
            >
              <input
                type="checkbox"
                checked={formData[field]}
                onChange={(e) => updateField(field, e.target.checked)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <GroupTitle>Other services</GroupTitle>
        <Stepper
          label="Interior windows"
          value={formData.windows}
          onChange={(value) => updateField("windows", value)}
          max={50}
        />
        <Stepper
          label="Blinds/Curtains"
          value={formData.blindsWindows}
          onChange={(value) => updateField("blindsWindows", value)}
          max={50}
        />
        <Stepper
          label="Bedsheet Changes"
          value={formData.bedsheetChanges}
          onChange={(value) => updateField("bedsheetChanges", value)}
          max={20}
        />
        <Stepper
          label="Staircases"
          value={formData.staircases}
          onChange={(value) => updateField("staircases", value)}
          max={10}
        />
      </section>

      <section className="space-y-3">
        <GroupTitle>Upholstery cleaning</GroupTitle>
        <Stepper
          label={`1-Seater · ${price(PRICING_CONFIG.furniture.oneSeater)}`}
          value={furniture.oneSeater}
          onChange={(value) => setFurniture("oneSeater", value)}
          max={10}
        />
        <Stepper
          label={`2-Seater · ${price(PRICING_CONFIG.furniture.twoSeater)}`}
          value={furniture.twoSeater}
          onChange={(value) => setFurniture("twoSeater", value)}
          max={10}
        />
        <Stepper
          label={`3-Seater · ${price(PRICING_CONFIG.furniture.threeSeater)}`}
          value={furniture.threeSeater}
          onChange={(value) => setFurniture("threeSeater", value)}
          max={10}
        />
        <Stepper
          label={`Chair · ${price(PRICING_CONFIG.furniture.chair)}`}
          value={furniture.chair}
          onChange={(value) => setFurniture("chair", value)}
          max={20}
        />
      </section>
    </ModalDialog>
  );
}
