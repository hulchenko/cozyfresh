import * as React from "react";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        `block min-h-20 w-full min-w-0 rounded-md border border-border bg-card px-3 shadow-xs ${textRoles.control.classes} placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive`,
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
