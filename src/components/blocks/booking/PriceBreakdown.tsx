"use client";

import { PriceBreakdown as PriceBreakdownType } from "@/types/booking";
import { formatCurrency, formatEstimatedTime } from "@/lib/pricing-calculator";

interface PriceBreakdownProps {
  breakdown: PriceBreakdownType;
}

export function PriceBreakdown({ breakdown }: PriceBreakdownProps) {
  return (
    <div className="bg-gradient-to-br from-card to-popover border border-primary/30 rounded-lg p-8 space-y-4 shadow-lg">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-medium text-muted-foreground">
          Estimated Total
        </h3>
        <div className="text-5xl font-bold text-primary">
          {formatCurrency(breakdown.subtotal)}
        </div>

        <p className="text-muted-foreground text-sm">GST not included</p>
        <p className="text-muted-foreground text-sm mt-2">
          Estimated duration with 2 cleaners:{" "}
          <span className="font-semibold text-foreground">
            {formatEstimatedTime(breakdown.billableHours)}
          </span>
        </p>
      </div>

      <div className="border-t border-border pt-4">
        <p className="text-muted-foreground text-sm text-center">
          Price and duration are estimates and may vary based on actual
          conditions
        </p>
      </div>
    </div>
  );
}
