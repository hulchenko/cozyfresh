'use client';

import { MinusIcon, PlusIcon } from 'lucide-react';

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
  disabled = false 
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
        <label className="text-light-text font-medium text-sm">{label}</label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-dark-elevated border border-dark-border text-light-text hover:border-neon-mint-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease"
        >
          <MinusIcon className="w-4 h-4" />
        </button>
        
        <div className="w-16 h-10 flex items-center justify-center bg-dark-surface border border-dark-border rounded-lg text-light-text font-semibold">
          {value}
        </div>
        
        <button
          type="button"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-dark-elevated border border-dark-border text-light-text hover:border-neon-mint-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

