import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

function Select({
  className,
  children,
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"select">, "ref">) {
  const ref = React.useRef<HTMLSelectElement>(null);
  const taps = React.useRef(0);

  // Uncontrolled: React's option rewrites close the iOS picker.
  React.useLayoutEffect(() => {
    if (ref.current && value != null && ref.current.value !== String(value)) {
      ref.current.value = String(value);
    }
  }, [value]);

  return (
    <div className="relative">
      <select
        {...props}
        ref={ref}
        data-slot="select"
        defaultValue={value}
        className={cn(
          "w-full appearance-none rounded-lg border border-border bg-card py-3 pl-4 pr-12 text-foreground focus:border-primary focus:outline-hidden",
          className
        )}
        onPointerDown={() => taps.current++}
        onChange={(event) => {
          onChange?.(event);
          // Skip blur if tapped again (iOS change fires late).
          if (taps.current === 1) event.currentTarget.blur();
          taps.current = 0;
        }}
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
