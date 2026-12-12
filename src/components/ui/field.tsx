import type { ComponentProps } from "react";

import { Label } from "@/components/ui/label";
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
            "block w-full rounded-md border border-border bg-card px-3 pb-1 pt-[18px] text-base shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 aria-invalid:border-destructive md:text-sm",
            multiline ? "min-h-20 pt-6" : "min-h-11",
            className
          )}
        />
        <Label htmlFor={id}>{label}</Label>
      </div>
      {hint && (
        <p
          id={`${id}-hint`}
          className="mt-1 px-0.5 text-sm text-muted-foreground"
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
