import * as React from "react";

import { cn } from "@/lib/utils";

const SurfaceCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-lg border border-border bg-card", className)}
    {...props}
  />
));
SurfaceCard.displayName = "SurfaceCard";

export { SurfaceCard };
