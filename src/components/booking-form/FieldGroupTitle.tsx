import type { ReactNode } from "react";
import { Text } from "@/components/ui/text";

export function FieldGroupTitle({ children }: { children: ReactNode }) {
  return (
    <Text
      role="badge"
      as="h3"
      className="mb-2 font-bold uppercase tracking-wide text-muted-foreground"
    >
      {children}
    </Text>
  );
}
