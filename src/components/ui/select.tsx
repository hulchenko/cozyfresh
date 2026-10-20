import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

function Select({
  className,
  children,
  onChange,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          "w-full appearance-none rounded-lg border border-border bg-card py-3 pl-4 pr-12 text-foreground focus:border-primary focus:outline-none",
          className
        )}
        onChange={(event) => {
          onChange?.(event);
          // iOS Safari keeps the select focused while its picker closes and
          // ignores taps meanwhile; blurring ends that at once. Touch only, so
          // arrow keys keep working on desktop.
          if (window.matchMedia("(pointer: coarse)").matches) {
            event.currentTarget.blur();
          }
        }}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

export { Select };
