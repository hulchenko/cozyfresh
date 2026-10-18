import { PRICING_DISPLAY } from "@/lib/pricing-config";

export function PriceCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-4xl font-extrabold tracking-tight text-primary">
        From {PRICING_DISPLAY.minimumCharge}
      </p>
      <p className="mt-1.5 text-lg font-semibold">
        2 cleaners · {PRICING_DISPLAY.minimumHours}-hour minimum
      </p>
      <p className="text-[15px] text-muted-foreground">
        then {PRICING_DISPLAY.totalHourly}/hr
      </p>
    </div>
  );
}
