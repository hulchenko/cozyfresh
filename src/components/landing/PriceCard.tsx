import { TrustList } from "@/components/landing/TrustList";
import { PRICING_DISPLAY } from "@/lib/pricing-config";

export function PriceCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-3xl font-extrabold leading-none tracking-tight text-primary">
          From {PRICING_DISPLAY.minimumCharge}
        </p>
        <p className="text-right text-[13px] leading-snug text-muted-foreground">
          2 cleaners · {PRICING_DISPLAY.minimumHours}-hr min
          <br />
          then {PRICING_DISPLAY.totalHourly}/hr
        </p>
      </div>
      <TrustList />
    </div>
  );
}
