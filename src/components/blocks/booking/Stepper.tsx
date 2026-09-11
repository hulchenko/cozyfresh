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
        <label className="text-foreground font-medium text-sm">{label}</label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-popover border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease"
        >
          <MinusIcon className="w-4 h-4" />
        </button>

        <SurfaceCard className="w-16 h-10 flex items-center justify-center text-foreground font-semibold">
          {value}
        </SurfaceCard>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-popover border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
