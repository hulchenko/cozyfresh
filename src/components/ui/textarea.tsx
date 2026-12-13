import * as React from "react";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

const fieldLayout = "block w-full min-w-0";
const fieldSurface = "rounded-md border bg-card px-3 shadow-xs";
const fieldState =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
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

export { Textarea };
