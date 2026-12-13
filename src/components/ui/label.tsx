import * as React from "react";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        `${textRoles.label.classes} select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70`,
        className
      )}
      {...props}
    />
  );
}

export { Label };
