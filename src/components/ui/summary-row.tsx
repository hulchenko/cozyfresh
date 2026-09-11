import type { ReactNode } from "react";

type SummaryRowProps = {
  label: ReactNode;
  value: ReactNode;
};

export function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
