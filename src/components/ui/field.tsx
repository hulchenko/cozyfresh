import type { ComponentProps } from "react";

import { Label } from "@/components/ui/label";
import { Text, textRoles } from "@/components/ui/text";
import { cn } from "@/lib/utils";

type FieldProps = Omit<ComponentProps<"input">, "placeholder"> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  multiline?: boolean;
  rows?: number;
};

export function Field({
  id,
  label,
  error,
  hint,
  multiline,
  required,
  className,
  ...props
}: FieldProps) {
  const Control = (multiline ? "textarea" : "input") as "input";
  const describedBy =
    [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div>
      <div className="floating-field">
        <Control
          {...props}
          id={id}
          placeholder=" "
          aria-required={required || undefined}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            "block w-full rounded-md border border-border bg-card px-3 pb-1 pt-[18px] shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 aria-invalid:border-destructive",
            textRoles.control.classes,
            multiline ? "min-h-20 pt-6" : "min-h-11",
            className
          )}
        />
        <Label htmlFor={id}>{label}</Label>
      </div>
      {hint && (
        <Text id={`${id}-hint`} role="small" className="mt-1 px-0.5">
          {hint}
        </Text>
      )}
      {error && (
        <Text
          id={`${id}-error`}
          role="small"
          className="mt-1 text-destructive"
          ariaRole="alert"
        >
          {error}
        </Text>
      )}
    </div>
  );
}
