import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        `block min-h-11 w-full min-w-0 rounded-md border border-border bg-card px-3 shadow-xs ${textRoles.control.classes} placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive`,
        className
      )}
      {...props}
    />
  );
}

export { Input };
