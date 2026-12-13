import type { ReactNode } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { cn } from "@/lib/utils";
import { Text, textRoles } from "@/components/ui/text";

const tileLayout = "flex min-h-11 cursor-pointer flex-col justify-center";
const tileSurface = "rounded-lg border bg-card px-3 py-2.5";
const tileLabel = `${textRoles.control.classes} leading-tight text-foreground`;
const tileState =
  "transition-colors hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50";
const tileChecked =
  "data-checked:border-primary data-checked:bg-tint data-checked:font-semibold data-checked:text-primary";

const tileClasses = (align: "center" | "start") =>
  cn(
    tileLayout,
    tileSurface,
    tileLabel,
    tileState,
    tileChecked,
    align === "start" ? "items-start text-left" : "text-center"
  );

function TileContent({
  label,
  description,
}: {
  label: ReactNode;
  description?: string;
}) {
  return (
    <>
      {label}
      {description && (
        <Text role="small" as="span" className="mt-0.5 font-normal leading-5">
          {description}
        </Text>
      )}
    </>
  );
}

export function Choice({
  label,
  description,
  align = "center",
  checked,
  disabled,
  name,
  onChange,
  className,
}: {
  label: ReactNode;
  description?: string;
  align?: "center" | "start";
  checked: boolean;
  disabled?: boolean;
  name?: string;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <Checkbox.Root
      checked={checked}
      disabled={disabled}
      name={name}
      onCheckedChange={(next) => onChange(next)}
      className={cn(tileClasses(align), className)}
    >
      <TileContent label={label} description={description} />
    </Checkbox.Root>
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
  align = "center",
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
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <RadioGroup
        name={name}
        value={value}
        onValueChange={(next) => onChange(next as T)}
        className={cn("grid min-w-0 gap-2", className)}
      >
        {options.map(
          ({ value: optionValue, label, description, disabled, className }) => (
            <Radio.Root
              key={optionValue}
              value={optionValue}
              disabled={disabled}
              className={cn(tileClasses(align), className)}
            >
              <TileContent label={label} description={description} />
            </Radio.Root>
          )
        )}
      </RadioGroup>
    </fieldset>
  );
}
