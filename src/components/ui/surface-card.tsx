import * as React from "react";

import { cn } from "@/lib/utils";

const SurfaceCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("bg-card border border-border rounded-lg", className)}
    {...props}
  />
));
SurfaceCard.displayName = "SurfaceCard";

export { SurfaceCard };
