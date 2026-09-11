"use client";

import { BookingFormData } from "@/types/booking";
import { Stepper } from "../Stepper";

interface AddOnsStepProps {
  formData: BookingFormData;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

export function AddOnsStep({ formData, updateField }: AddOnsStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-foreground">
          Add-Ons & Extras
        </h2>
        <p className="text-sm text-muted-foreground">
          Select any additional services you&apos;d like
        </p>
      </div>

      {/* Checkboxes - Additional Areas & Appliances */}
      <div className="space-y-2">
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary">
          <input
            type="checkbox"
            checked={formData.hasBasement}
            onChange={(e) => updateField("hasBasement", e.target.checked)}
            className="h-5 w-5 rounded border-border bg-popover text-primary focus:ring-primary focus:ring-offset-0"
          />
          <span className="font-medium text-foreground">Basement</span>
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary">
          <input
            type="checkbox"
            checked={formData.hasLaundryRoom}
            onChange={(e) => updateField("hasLaundryRoom", e.target.checked)}
            className="h-5 w-5 rounded border-border bg-popover text-primary focus:ring-primary focus:ring-offset-0"
          />
          <span className="font-medium text-foreground">Laundry Room</span>
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary">
          <input
            type="checkbox"
            checked={formData.cleanFridge}
            onChange={(e) => updateField("cleanFridge", e.target.checked)}
            className="h-5 w-5 rounded border-border bg-popover text-primary focus:ring-primary focus:ring-offset-0"
          />
          <span className="font-medium text-foreground">
            Refrigerator (deep clean)
          </span>
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary">
          <input
            type="checkbox"
            checked={formData.cleanOven}
            onChange={(e) => updateField("cleanOven", e.target.checked)}
            className="h-5 w-5 rounded border-border bg-popover text-primary focus:ring-primary focus:ring-offset-0"
          />
          <span className="font-medium text-foreground">Oven (deep clean)</span>
        </label>
      </div>

      {/* Two Column Layout */}
      <div className="rounded-xl border border-border bg-card/50 p-5">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:divide-x md:divide-border">
          {/* Left Column: Upholstery Cleaning */}
          <div className="md:pr-6">
            <h3 className="mb-3 text-lg font-semibold text-foreground">
              Upholstery Cleaning
            </h3>
            <div className="space-y-3">
              <Stepper
                label="1-Seater"
                value={formData.furnitureCleaning.oneSeater}
                onChange={(value) =>
                  updateField("furnitureCleaning", {
                    ...formData.furnitureCleaning,
                    oneSeater: value,
                  })
                }
                min={0}
                max={10}
              />

              <Stepper
                label="2-Seater"
                value={formData.furnitureCleaning.twoSeater}
                onChange={(value) =>
                  updateField("furnitureCleaning", {
                    ...formData.furnitureCleaning,
                    twoSeater: value,
                  })
                }
                min={0}
                max={10}
              />

              <Stepper
                label="3-Seater"
                value={formData.furnitureCleaning.threeSeater}
                onChange={(value) =>
                  updateField("furnitureCleaning", {
                    ...formData.furnitureCleaning,
                    threeSeater: value,
                  })
                }
                min={0}
                max={10}
              />

              <Stepper
                label="Chair"
                value={formData.furnitureCleaning.chair}
                onChange={(value) =>
                  updateField("furnitureCleaning", {
                    ...formData.furnitureCleaning,
                    chair: value,
                  })
                }
                min={0}
                max={20}
              />
            </div>
          </div>

          {/* Right Column: Other Services */}
          <div className="md:pl-6">
            <h3 className="mb-3 text-lg font-semibold text-foreground">
              Other Services
            </h3>
            <div className="space-y-3">
              <Stepper
                label="Blinds/Curtains"
                value={formData.blindsWindows}
                onChange={(value) => updateField("blindsWindows", value)}
                min={0}
                max={50}
              />

              <Stepper
                label="Bedsheet Changes"
                value={formData.bedsheetChanges}
                onChange={(value) => updateField("bedsheetChanges", value)}
                min={0}
                max={20}
              />

              <Stepper
                label="Staircases"
                value={formData.staircases}
                onChange={(value) => updateField("staircases", value)}
                min={0}
                max={10}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
