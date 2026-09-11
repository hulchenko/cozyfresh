"use client";

import { PriceBreakdown as PriceBreakdownType } from "@/types/booking";
import { formatCurrency, formatEstimatedTime } from "@/lib/pricing-calculator";

interface PriceBreakdownProps {
  breakdown: PriceBreakdownType;
}

export function PriceBreakdown({ breakdown }: PriceBreakdownProps) {
  return (
    <div className="space-y-4 rounded-lg border border-primary/30 bg-gradient-to-br from-card to-popover p-8 shadow-lg">
      <div className="space-y-2 text-center">
        <h3 className="text-lg font-medium text-muted-foreground">
          Estimated Total
        </h3>
        <div className="text-5xl font-bold text-primary">
          {formatCurrency(breakdown.subtotal)}
        </div>

        <p className="text-sm text-muted-foreground">GST not included</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Estimated duration with 2 cleaners:{" "}
          <span className="font-semibold text-foreground">
            {formatEstimatedTime(breakdown.billableHours)}
          </span>
        </p>
      </div>

      <div className="border-t border-border pt-4">
        <p className="text-center text-sm text-muted-foreground">
          Price and duration are estimates and may vary based on actual
          conditions
        </p>
      </div>
    </div>
  );
}
