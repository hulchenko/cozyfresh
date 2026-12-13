import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

const fieldLayout = "block h-11 min-h-11 w-full min-w-0";
const fieldSurface = "rounded-md border bg-card px-3 shadow-xs";
const fieldState =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldLayout,
        fieldSurface,
        textRoles.control.classes,
        fieldState,
        className
      )}
      {...props}
    />
  );
}

export { Input };
