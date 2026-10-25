import { MinusIcon, PlusIcon } from "lucide-react";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  label?: string;
  /** "stacked" puts the label on top, so a few counters fit in one row. */
  variant?: "row" | "stacked";
}

const STYLES = {
  row: {
    root: "flex items-center justify-between gap-3",
    label: "min-w-0 text-foreground font-medium text-sm leading-tight",
    controls: "flex shrink-0 items-center gap-2",
    button:
      "flex items-center justify-center size-9 sm:size-10 rounded-lg bg-muted border border-border text-foreground hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
    icon: "w-4 h-4",
    value:
      "min-w-10 sm:min-w-16 h-9 sm:h-10 px-2 flex items-center justify-center bg-card border border-border rounded-lg text-foreground font-semibold",
  },
  stacked: {
    root: "flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-card px-2 py-2.5 text-center",
    label: "text-sm font-medium leading-tight",
    controls: "flex items-center justify-center gap-1.5",
    button:
      "flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50",
    icon: "size-4",
    value: "min-w-5 text-base font-extrabold",
  },
};

export function Stepper({
  value,
  onChange,
  max = 99,
  label,
  variant = "row",
}: StepperProps) {
  const stacked = variant === "stacked";
  const styles = STYLES[variant];
  const Label = stacked ? "span" : "label";
  const Value = stacked ? "output" : "div";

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
    <div
      className={styles.root}
      {...(stacked && { role: "group", "aria-label": label })}
    >
      {label && <Label className={styles.label}>{label}</Label>}
      <div className={styles.controls}>
        <button
          type="button"
          onClick={handleDecrement}
          disabled={value <= 0}
          className={styles.button}
          aria-label={label ? `Decrease ${label}` : "Decrease"}
        >
          <MinusIcon className={styles.icon} />
        </button>

        <Value
          className={styles.value}
          {...(stacked && { "aria-label": `${label} count` })}
        >
          {value}
        </Value>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={value >= max}
          className={styles.button}
          aria-label={label ? `Increase ${label}` : "Increase"}
        >
          <PlusIcon className={styles.icon} />
        </button>
      </div>
    </div>
  );
}
