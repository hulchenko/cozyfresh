"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ACTIVE_PROMO } from "@/lib/pricing-config";

const STORAGE_KEY = "promo-banner-dismissed";

function getSnapshot() {
  const dismissed = localStorage.getItem(STORAGE_KEY);
  return ACTIVE_PROMO.enabled && dismissed !== "true";
}

function getServerSnapshot() {
  return false;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function usePromoBannerVisible() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const PROMO_BANNER_HEIGHT = 40;

export function PromoBanner() {
  const isVisible = usePromoBannerVisible();

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    window.dispatchEvent(new Event("storage"));
  };

  if (!isVisible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-neon-mint-600 to-neon-mint-500 text-dark-bg">
      <div className="container mx-auto px-4 py-2.5 flex items-center justify-center gap-4 text-sm font-medium relative">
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
        <button
          onClick={handleDismiss}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-dark-bg/20 rounded transition-colors"
          aria-label="Dismiss banner"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
