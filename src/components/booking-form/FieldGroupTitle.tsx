import type { ReactNode } from "react";

export function FieldGroupTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
      {children}
    </h3>
  );
}
