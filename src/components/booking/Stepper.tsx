import { MinusIcon, PlusIcon } from "lucide-react";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  label?: string;
}

export function Stepper({ value, onChange, max = 99, label }: StepperProps) {
  const handleDecrement = () => {
    if (value > 0) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3">
      {label && (
        <label className="min-w-0 text-foreground font-medium text-sm leading-tight">
          {label}
        </label>
      )}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={value <= 0}
          className="flex items-center justify-center size-9 sm:size-10 rounded-lg bg-muted border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label={label ? `Decrease ${label}` : "Decrease"}
        >
          <MinusIcon className="w-4 h-4" />
        </button>

        <div className="min-w-10 sm:min-w-16 h-9 sm:h-10 px-2 flex items-center justify-center bg-card border border-border rounded-lg text-foreground font-semibold">
          {value}
        </div>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={value >= max}
          className="flex items-center justify-center size-9 sm:size-10 rounded-lg bg-muted border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label={label ? `Increase ${label}` : "Increase"}
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
