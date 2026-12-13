import type { ReactNode } from "react";
import { Text } from "@/components/ui/text";

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Text role="subheading" as="h2" className="mb-4">
        {title}
      </Text>
      {children}
    </div>
  );
}
