import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Text } from "@/components/ui/text";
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
  const Control = (multiline ? Textarea : Input) as typeof Input;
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
            "pb-1 pt-[18px]",
            multiline && "min-h-20 pt-6",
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
