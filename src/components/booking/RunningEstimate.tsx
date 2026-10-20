"use client";

import Image from "next/image";
import { Info, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { formatDuration, type EstimateView } from "@/lib/estimate-view";
import {
  formatCents,
  formatEstimatedTimeShort,
} from "@/lib/pricing-calculator";
import { PRICING_DISPLAY } from "@/lib/pricing-config";

const TRUST_POINTS = [
  "No deposit, pay after the clean",
  "Missed something? We come back",
  "Free rescheduling with 24 hours notice",
];

const TEAM_PHOTOS = ["/images/staff-1.webp", "/images/staff-2.webp"];

interface EstimateProps {
  estimate: EstimateView;
}

function Heading({
  estimate,
  onClose,
}: EstimateProps & { onClose?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Your estimate
        </p>
        <p
          aria-live="polite"
          className="text-4xl font-extrabold tracking-tight text-primary"
        >
          {formatCents(estimate.subtotalCents)}
          <small className="ml-1 text-sm font-semibold tracking-normal text-muted-foreground">
            + GST
          </small>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">
            About {formatDuration(estimate.time.billableMinutes)}
          </strong>{" "}
          with {estimate.time.cleaners} cleaners
        </p>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-primary text-primary hover:bg-muted"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

function Chips({ items, tone }: { items: string[]; tone: "room" | "extra" }) {
  return (
    <>
      {items.map((item) => (
        <li
          key={item}
          className={
            tone === "extra"
              ? "rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-foreground"
              : "rounded-full bg-muted px-3 py-1 text-[13px] font-semibold text-foreground"
          }
        >
          {item}
        </li>
      ))}
    </>
  );
}

function GroupTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
      {children}
    </h3>
  );
}

function TimeWorking({ estimate }: EstimateProps) {
  const { time } = estimate;
  return (
    <details className="rounded-lg border border-dashed border-border bg-background px-3 py-2.5 text-[13.5px]">
      <summary className="cursor-pointer list-none font-bold text-accent-foreground [&::-webkit-details-marker]:hidden">
        <Info className="mr-2 inline size-3.5 align-[-2px]" aria-hidden />
        How is the time worked out?
      </summary>
      <ol className="mt-2.5 list-decimal space-y-1 pl-5 text-muted-foreground">
        <li>
          Rooms and extras add up to{" "}
          <strong className="text-foreground">
            {formatDuration(time.workMinutes)}
          </strong>{" "}
          of work.
        </li>
        <li>
          {time.cleaners} cleaners share it:{" "}
          <strong className="text-foreground">
            {formatDuration(time.perCleanerMinutes)}
          </strong>
          .{" "}
          {time.atMinimum ? (
            <>
              Our minimum is {formatDuration(time.minimumMinutes)}, so we bill{" "}
              <strong className="text-foreground">
                {formatDuration(time.billableMinutes)}
              </strong>
              .
            </>
          ) : (
            <>
              We bill in 15-minute steps:{" "}
              <strong className="text-foreground">
                {formatDuration(time.billableMinutes)}
              </strong>
              .
            </>
          )}
        </li>
        <li>
          {formatDuration(time.billableMinutes)} ×{" "}
          {formatCents(time.hourlyRateCents)} an hour for the team ={" "}
          <strong className="text-foreground">
            {formatCents(estimate.lines[0].cents)}
          </strong>
          .
        </li>
      </ol>
    </details>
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

/** What gets cleaned, what you pay, and the working behind the time. */
function Details({ estimate }: EstimateProps) {
  return (
    <>
      <section aria-labelledby="clean-heading">
        <h3
          id="clean-heading"
          className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground"
        >
          What we&apos;ll clean
        </h3>
        <ul className="flex flex-wrap gap-1.5">
          <Chips items={estimate.rooms} tone="room" />
          <Chips items={estimate.extras} tone="extra" />
        </ul>
      </section>

      <section>
        <GroupTitle>What you pay</GroupTitle>
        <dl className="text-[15px]">
          {estimate.lines.map((line) => (
            <div key={line.key} className="flex justify-between gap-4 py-2">
              <dt>
                {line.label}
                {line.detail && (
                  <small className="mt-0.5 block text-[12.5px] font-medium text-muted-foreground">
                    {line.detail}
                    {line.key === "cleaning" &&
                      estimate.time.atMinimum &&
                      " (minimum)"}
                  </small>
                )}
              </dt>
              <dd className="whitespace-nowrap font-semibold tabular-nums">
                {formatCents(line.cents)}
              </dd>
            </div>
          ))}
          <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 text-base font-extrabold">
            <dt>Estimate</dt>
            <dd className="tabular-nums">
              {formatCents(estimate.subtotalCents)}
            </dd>
          </div>
        </dl>
      </section>

      <TimeWorking estimate={estimate} />
    </>
  );
}

/** Same content as the details modal, shown inline on the review step (below xl). */
export function EstimateSummary({ estimate }: EstimateProps) {
  return (
    <section
      aria-label="Your estimate"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 xl:hidden"
    >
      <Heading estimate={estimate} />
      <Details estimate={estimate} />
      <p className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-bold text-accent-foreground">
        <CheckIcon className="size-4 shrink-0" /> No deposit. You pay after the
        clean.
      </p>
      <FinePrint />
    </section>
  );
}

export function EstimateCard({ estimate }: EstimateProps) {
  return (
    <aside
      aria-label="Your estimate"
      className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft"
    >
      <Heading estimate={estimate} />
      <Details estimate={estimate} />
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
  estimate,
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
                  {formatCents(estimate.subtotalCents)}
                </span>
                <span className="text-sm min-[380px]:text-base font-semibold text-foreground">
                  for{" "}
                  {formatEstimatedTimeShort(estimate.time.billableMinutes / 60)}
                </span>
              </span>
            </button>

            {/* Native modal: centred, dimmed backdrop, closes on Escape. */}
            <dialog
              ref={detailsRef}
              aria-label="Your estimate"
              onClick={(e) => {
                // Clicks on the backdrop land on the <dialog> itself.
                if (e.target === e.currentTarget) detailsRef.current?.close();
              }}
              className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/50"
            >
              <div className="space-y-5 p-5">
                <Heading
                  estimate={estimate}
                  onClose={() => detailsRef.current?.close()}
                />
                <Details estimate={estimate} />
                <p className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-bold text-accent-foreground">
                  <CheckIcon className="size-4 shrink-0" /> No deposit. You pay
                  after the clean.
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
