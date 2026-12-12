import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CounterProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  step?: number;
  format?: (value: number) => string;
  label?: string;
}

export function Counter({
  value,
  onChange,
  max = 99,
  step = 1,
  format,
  label,
}: CounterProps) {
  const decrease = () => {
    if (value - step >= 0) onChange(value - step);
  };
  const increase = () => {
    if (value + step <= max) onChange(value + step);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center justify-between gap-3 py-2"
    >
      {label && (
        <span className="min-w-0 text-base font-medium leading-tight text-foreground">
          {label}
        </span>
      )}
      <div className="flex shrink-0 items-center gap-2">
        <StepButton
          disabled={value - step < 0}
          onClick={decrease}
          label={label ? `Decrease ${label}` : "Decrease"}
        >
          <Minus aria-hidden />
        </StepButton>
        <output
          aria-label={label ? `${label} count` : undefined}
          className={cn(
            "text-center text-lg font-semibold text-foreground",
            format ? "min-w-24" : "min-w-7"
          )}
        >
          {format ? format(value) : value}
        </output>
        <StepButton
          disabled={value + step > max}
          onClick={increase}
          label={label ? `Increase ${label}` : "Increase"}
        >
          <Plus aria-hidden />
        </StepButton>
      </div>
    </div>
  );
}

function StepButton({
  label,
  children,
  ...props
}: {
  label: string;
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      aria-label={label}
      className="w-11 px-0"
      {...props}
    >
      {children}
    </Button>
  );
}
