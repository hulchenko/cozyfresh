import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  label?: string;
  /** Accent on the booking form. Muted inside the extras dialog. */
  tone?: "accent" | "muted";
}

const BUTTON = {
  accent: "bg-accent text-accent-foreground hover:opacity-80",
  muted: "border border-border bg-muted text-foreground hover:border-primary",
};

export function Stepper({
  value,
  onChange,
  max = 99,
  label,
  tone = "muted",
}: StepperProps) {
  const decrease = () => {
    if (value > 0) onChange(value - 1);
  };
  const increase = () => {
    if (value < max) onChange(value + 1);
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
          tone={tone}
          disabled={value <= 0}
          onClick={decrease}
          label={label ? `Decrease ${label}` : "Decrease"}
        >
          <Minus aria-hidden />
        </StepButton>
        <output
          aria-label={label ? `${label} count` : undefined}
          className="min-w-7 text-center text-lg font-semibold text-foreground"
        >
          {value}
        </output>
        <StepButton
          tone={tone}
          disabled={value >= max}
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
  tone,
  disabled,
  onClick,
  label,
  children,
}: {
  tone: "accent" | "muted";
  disabled: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "flex size-11 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:opacity-50 [&_svg]:size-5",
        BUTTON[tone]
      )}
    >
      {children}
    </button>
  );
}
