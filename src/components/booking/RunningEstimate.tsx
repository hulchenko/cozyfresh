"use client";

import Image from "next/image";
import { Info, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import {
  formatCurrency,
  formatEstimatedTime,
  formatEstimatedTimeShort,
} from "@/lib/pricing-calculator";
import { PRICING_CONFIG, PRICING_DISPLAY } from "@/lib/pricing-config";
import type { PriceBreakdown } from "@/types/booking";

const TRUST_POINTS = [
  "No deposit, pay after the clean",
  "Missed something? We come back",
  "Free rescheduling with 24 hours notice",
];

const TEAM_PHOTOS = ["/images/staff-1.webp", "/images/staff-2.webp"];

interface EstimateProps {
  breakdown: PriceBreakdown;
}

function EstimateLines({ breakdown }: EstimateProps) {
  const timedItems = breakdown.lineItems.filter((item) => item.minutes);
  const flatFees = breakdown.lineItems.filter(
    (item) => !item.minutes && item.price > 0
  );
  const isAtMinimum =
    breakdown.totalMinutes / 60 / 2 < PRICING_CONFIG.minimums.hours;

  return (
    <dl className="space-y-1.5 text-sm">
      {timedItems.map((item) => (
        <div key={item.description} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{item.description}</dt>
          <dd className="text-foreground">{item.minutes} min</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-border pt-2">
        <dt className="text-muted-foreground">
          2 cleaners × {formatEstimatedTime(breakdown.billableHours)}
          {isAtMinimum && " (minimum)"}
        </dt>
        <dd className="text-foreground">
          {formatCurrency(breakdown.baseLabor)}
        </dd>
      </div>
      {flatFees.map((item) => (
        <div key={item.description} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{item.description}</dt>
          <dd className="text-foreground">{formatCurrency(item.price)}</dd>
        </div>
      ))}
      {breakdown.travelFee > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Travel fee</dt>
          <dd className="text-foreground">
            {formatCurrency(breakdown.travelFee)}
          </dd>
        </div>
      )}
      <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-bold">
        <dt className="text-foreground">Estimate</dt>
        <dd className="text-foreground">
          {formatCurrency(breakdown.subtotal)}
        </dd>
      </div>
    </dl>
  );
}

function FinePrint() {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      GST extra. {PRICING_DISPLAY.travelFee} travel fee outside Calgary
      (Airdrie, Chestermere, Cochrane, Okotoks, Strathmore). Final price depends
      on the actual time, billed in 15-minute steps.
    </p>
  );
}

/** Same breakdown as the details modal, shown inline on the review step (below xl). */
export function EstimateSummary({ breakdown }: EstimateProps) {
  return (
    <section
      aria-label="Your estimate"
      className="space-y-4 rounded-lg border border-border bg-card p-5 xl:hidden"
    >
      <h3 className="text-lg font-semibold text-foreground">Your estimate</h3>
      <EstimateLines breakdown={breakdown} />
      <p className="text-sm text-muted-foreground">
        No deposit. You pay after the clean.
      </p>
      <FinePrint />
    </section>
  );
}

export function EstimateCard({ breakdown }: EstimateProps) {
  return (
    <aside
      aria-label="Your estimate"
      className="sticky top-24 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Your estimate
        </p>
        <p
          aria-live="polite"
          className="text-4xl font-extrabold tracking-tight text-primary"
        >
          {formatCurrency(breakdown.subtotal)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatEstimatedTime(breakdown.billableHours)} with 2 cleaners
        </p>
      </div>

      <EstimateLines breakdown={breakdown} />
      <FinePrint />

      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {TRUST_POINTS.map((point) => (
          <li key={point} className="flex items-center gap-2">
            <CheckIcon className="size-4 shrink-0 text-primary" />
            {point}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <div className="flex -space-x-3">
          {TEAM_PHOTOS.map((src) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full border-2 border-card object-cover object-[center_25%]"
            />
          ))}
        </div>
        <p className="text-sm leading-snug text-muted-foreground">
          <span className="block font-semibold text-foreground">
            Natalia &amp; Olena
          </span>
          will be the ones cleaning your home
        </p>
      </div>
    </aside>
  );
}

export function EstimateBar({
  breakdown,
  showEstimate = true,
  children,
}: EstimateProps & { showEstimate?: boolean; children: ReactNode }) {
  const detailsRef = useRef<HTMLDialogElement>(null);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] xl:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-2 min-[380px]:gap-3">
        {showEstimate && (
          <>
            <button
              type="button"
              onClick={() => detailsRef.current?.showModal()}
              className="min-w-0 flex-1 text-left"
            >
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Your estimate
                <Info
                  aria-label="Show details"
                  className="size-3.5 text-primary"
                />
              </span>
              <span
                aria-live="polite"
                className="flex flex-wrap items-baseline gap-x-1.5"
              >
                <span className="text-xl min-[380px]:text-2xl font-extrabold tracking-tight text-foreground">
                  {formatCurrency(breakdown.subtotal)}
                </span>
                <span className="text-sm min-[380px]:text-base font-semibold text-foreground">
                  for {formatEstimatedTimeShort(breakdown.billableHours)}
                </span>
              </span>
            </button>

            {/* Native modal: centred, dimmed backdrop, closes on Escape. */}
            <dialog
              ref={detailsRef}
              onClick={(e) => {
                // Clicks on the backdrop land on the <dialog> itself.
                if (e.target === e.currentTarget) detailsRef.current?.close();
              }}
              className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/50"
            >
              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-lg font-semibold">
                    How we got {formatCurrency(breakdown.subtotal)}
                  </h2>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => detailsRef.current?.close()}
                    className="-m-2 rounded-full p-2 text-muted-foreground hover:bg-muted"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
                <EstimateLines breakdown={breakdown} />
                <p className="text-sm text-muted-foreground">
                  No deposit. You pay after the clean.
                </p>
                <FinePrint />
              </div>
            </dialog>
          </>
        )}

        {children}
      </div>
    </div>
  );
}
