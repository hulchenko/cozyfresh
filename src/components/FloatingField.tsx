import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";

// Class for the <Input> / <Textarea> inside a FloatingField.
export const FLOATING_INPUT_CLASS =
  "h-11 bg-card px-3 pb-1 pt-[18px] aria-[invalid=true]:border-destructive";

// Input with a label that sits inside it and floats up once there is a value.
// The control needs `placeholder=" "` for the CSS in globals.css to work.
export function FloatingField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="floating-field">
        {children}
        <Label htmlFor={id}>{label}</Label>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-[13px] text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
