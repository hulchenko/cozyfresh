"use client";

import { PriceBreakdown as PriceBreakdownType } from "@/types/booking";
import { formatCurrency, formatEstimatedTime } from "@/lib/pricing-calculator";

interface PriceBreakdownProps {
  breakdown: PriceBreakdownType;
}

export function PriceBreakdown({ breakdown }: PriceBreakdownProps) {
  const hasPromo = !!breakdown.promo;

  return (
    <div className="bg-gradient-to-br from-dark-surface to-dark-elevated border border-neon-mint-500/30 rounded-lg p-8 space-y-4 shadow-lg">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-medium text-light-muted">
          Estimated Total
        </h3>

        {hasPromo ? (
          <>
            <div className="text-2xl text-light-subtle line-through">
              {formatCurrency(breakdown.subtotal)}
            </div>
            <div className="text-5xl font-bold text-neon-mint-500">
              {formatCurrency(breakdown.discountedSubtotal)}
            </div>
            <div className="inline-flex items-center gap-2 bg-neon-mint-500/10 border border-neon-mint-500/30 rounded-full px-4 py-1.5">
              <span className="text-neon-mint-400 text-sm font-medium">
                You save {formatCurrency(breakdown.promo!.amount)} with our{" "}
                {breakdown.promo!.code} offer
              </span>
            </div>
          </>
        ) : (
          <div className="text-5xl font-bold text-neon-mint-500">
            {formatCurrency(breakdown.discountedSubtotal)}
          </div>
        )}

        <p className="text-light-subtle text-sm">GST not included</p>
        <p className="text-light-muted text-sm mt-2">
          Estimated duration with 2 cleaners:{" "}
          <span className="font-semibold text-light-text">
            {formatEstimatedTime(breakdown.billableHours)}
          </span>
        </p>
      </div>

      <div className="border-t border-dark-border pt-4">
        <p className="text-light-muted text-sm text-center">
          Price and duration are estimates and may vary based on actual
          conditions
        </p>
      </div>
    </div>
  );
}
