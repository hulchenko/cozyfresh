import { TrustList } from "@/components/landing/TrustList";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { Text } from "@/components/ui/text";

export function PriceCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Text
          role="price"
          className="font-extrabold leading-none tracking-tight text-primary"
        >
          From {PRICING_DISPLAY.minimumCharge}
        </Text>
        <Text role="small" className="text-right leading-snug">
          2 cleaners · {PRICING_DISPLAY.minimumHours}-hr min
          <br />
          then {PRICING_DISPLAY.totalHourly}/hr
        </Text>
      </div>
      <TrustList />
    </div>
  );
}
