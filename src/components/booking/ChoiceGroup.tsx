import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChoiceOption<T extends string | number> {
  value: T;
  label: ReactNode;
  description?: string;
  disabled?: boolean;
}

interface ChoiceGroupProps<T extends string | number> {
  name: string;
  legend: string;
  value: T | null;
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  /** "tiles" centres short labels; "cards" left-aligns a title and a subtitle. */
  layout?: "tiles" | "cards";
  className?: string;
}

/** Buttons that act as one radio group: pick exactly one. */
export function ChoiceGroup<T extends string | number>({
  name,
  legend,
  value,
  onChange,
  options,
  layout = "tiles",
  className,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset className={cn("grid min-w-0 gap-2", className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              layout === "cards" ? "items-start text-left" : "text-center",
              "flex cursor-pointer flex-col justify-center rounded-lg border px-3 py-2.5 text-sm leading-tight transition-colors has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary",
              selected
                ? "border-primary bg-tint font-semibold text-primary"
                : "border-border bg-card text-foreground hover:border-primary"
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              disabled={option.disabled}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {/* {option.label} */}
            {layout === "cards" ? (
              <span className="text-base">{option.label}</span>
            ) : (
              option.label
            )}
            {option.description && (
              <span className="mt-0.5 text-xs font-normal text-muted-foreground">
                {option.description}
              </span>
            )}
          </label>
        );
      })}
    </fieldset>
  );
}
