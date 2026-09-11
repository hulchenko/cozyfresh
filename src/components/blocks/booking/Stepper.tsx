"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { SurfaceCard } from "@/components/ui/surface-card";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  disabled?: boolean;
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  disabled = false,
}: StepperProps) {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className="flex items-center justify-between">
      {label && (
        <label className="text-sm font-medium text-foreground">{label}</label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-popover text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Decrease"
        >
          <MinusIcon className="h-4 w-4" />
        </button>

        <SurfaceCard className="flex h-10 w-16 items-center justify-center font-semibold text-foreground">
          {value}
        </SurfaceCard>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-popover text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Increase"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
