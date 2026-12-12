import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Decorative sage circle. The control around it is the button, not this mark. */
export function IconCircle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-4",
        className
      )}
    >
      {children}
    </span>
  );
}
