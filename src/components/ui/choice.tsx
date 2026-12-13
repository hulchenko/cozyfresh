import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Text, textRoles } from "@/components/ui/text";

type ChoiceProps = Omit<ComponentProps<"input">, "onChange" | "type"> & {
  type?: "radio" | "checkbox";
  label: ReactNode;
  description?: string;
  align?: "center" | "start";
  onChange: (checked: boolean) => void;
};

export function Choice({
  type = "checkbox",
  label,
  description,
  align = "center",
  onChange,
  className,
  ...props
}: ChoiceProps) {
  return (
    <label
      className={cn(
        `flex min-h-11 cursor-pointer flex-col justify-center rounded-lg border px-3 py-2.5 ${textRoles.control.classes} leading-tight transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:ring-2 has-focus-visible:ring-ring`,
        align === "start" ? "items-start text-left" : "text-center",
        props.checked
          ? "border-primary bg-tint font-semibold text-primary"
          : "border-border bg-card text-foreground hover:border-primary",
        className
      )}
    >
      <input
        {...props}
        type={type}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      {label}
      {description && (
        <Text role="small" as="span" className="mt-0.5 font-normal">
          {description}
        </Text>
      )}
    </label>
  );
}

interface ChoiceOption<T extends string | number> {
  value: T;
  label: ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function ChoiceGroup<T extends string | number>({
  name,
  legend,
  value,
  onChange,
  options,
  align,
  className,
}: {
  name: string;
  legend: string;
  value: T | null;
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <fieldset className={cn("grid min-w-0 gap-2", className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map(({ value: optionValue, ...option }) => (
        <Choice
          key={optionValue}
          {...option}
          type="radio"
          name={name}
          value={optionValue}
          align={align}
          checked={optionValue === value}
          onChange={() => onChange(optionValue)}
        />
      ))}
    </fieldset>
  );
}
