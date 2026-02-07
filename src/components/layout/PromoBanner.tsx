import Link from "next/link";
import { ACTIVE_PROMO } from "@/lib/pricing-config";

export const PROMO_BANNER_HEIGHT = ACTIVE_PROMO.enabled ? 40 : 0;

export function PromoBanner() {
  if (!ACTIVE_PROMO.enabled) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-neon-mint-600 to-neon-mint-500 text-dark-bg">
      <div className="container mx-auto px-4 py-2.5 flex items-center justify-center gap-4 text-sm font-medium">
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <span className="font-semibold">{ACTIVE_PROMO.title}:</span>
          <span>{ACTIVE_PROMO.description}</span>
          <Link
            href="/book-service"
            className="bg-dark-bg text-neon-mint-400 px-4 py-1 rounded-full text-xs font-semibold hover:bg-dark-elevated transition-colors"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}
