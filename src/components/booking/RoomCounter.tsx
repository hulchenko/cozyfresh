import { MinusIcon, PlusIcon } from "lucide-react";

interface RoomCounterProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max: number;
}

const BUTTON =
  "flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50";

/** A compact count with its label on top, so three of them fit in one row. */
export function RoomCounter({ label, value, onChange, max }: RoomCounterProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-card px-2 py-2.5 text-center"
    >
      <span className="text-sm font-medium leading-tight">{label}</span>
      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={value <= 0}
          className={BUTTON}
          aria-label={`Decrease ${label}`}
        >
          <MinusIcon className="size-4" />
        </button>
        <output
          aria-label={`${label} count`}
          className="min-w-5 text-base font-extrabold"
        >
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          className={BUTTON}
          aria-label={`Increase ${label}`}
        >
          <PlusIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
