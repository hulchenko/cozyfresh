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
        <h2 className="text-2xl font-bold text-light-text mb-1">
          Add-Ons & Extras
        </h2>
        <p className="text-light-muted text-sm">
          Select any additional services you&apos;d like
        </p>
      </div>

      {/* Checkboxes - Additional Areas & Appliances */}
      <div className="space-y-2">
        <label className="flex items-center gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer hover:border-neon-mint-500 transition-colors">
          <input
            type="checkbox"
            checked={formData.hasBasement}
            onChange={(e) => updateField("hasBasement", e.target.checked)}
            className="w-5 h-5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
          />
          <span className="text-light-text font-medium">Basement</span>
        </label>

        <label className="flex items-center gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer hover:border-neon-mint-500 transition-colors">
          <input
            type="checkbox"
            checked={formData.hasLaundryRoom}
            onChange={(e) => updateField("hasLaundryRoom", e.target.checked)}
            className="w-5 h-5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
          />
          <span className="text-light-text font-medium">Laundry Room</span>
        </label>

        <label className="flex items-center gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer hover:border-neon-mint-500 transition-colors">
          <input
            type="checkbox"
            checked={formData.cleanFridge}
            onChange={(e) => updateField("cleanFridge", e.target.checked)}
            className="w-5 h-5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
          />
          <span className="text-light-text font-medium">
            Refrigerator (deep clean)
          </span>
        </label>

        <label className="flex items-center gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg cursor-pointer hover:border-neon-mint-500 transition-colors">
          <input
            type="checkbox"
            checked={formData.cleanOven}
            onChange={(e) => updateField("cleanOven", e.target.checked)}
            className="w-5 h-5 rounded border-dark-border bg-dark-elevated text-neon-mint-500 focus:ring-neon-mint-500 focus:ring-offset-0"
          />
          <span className="text-light-text font-medium">Oven (deep clean)</span>
        </label>
      </div>

      {/* Two Column Layout */}
      <div className="bg-dark-surface/50 border border-dark-border rounded-xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x md:divide-dark-border">
          {/* Left Column: Upholstery Cleaning */}
          <div className="md:pr-6">
            <h3 className="text-lg font-semibold text-light-text mb-3">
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
            <h3 className="text-lg font-semibold text-light-text mb-3">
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
