"use client";

import Image from "next/image";
import { Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { FieldGroupTitle } from "@/components/booking-form/FieldGroupTitle";
import { estimateChips } from "@/lib/booking-presentation";
import { formatCents, formatDuration, type Estimate } from "@/lib/estimate";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import type { BookingDetails } from "@/types/booking";
import { Text, textRoles } from "@/components/ui/text";

const TRUST_POINTS = [
  "No deposit, pay after the clean",
  "Missed something? We come back",
  "Free rescheduling with 24 hours notice",
];

const TEAM_PHOTOS = ["/images/staff-1.webp", "/images/staff-2.webp"];

interface EstimateProps {
  estimate: Estimate;
  details: BookingDetails;
}

function Heading({
  estimate,
  onClose,
}: Pick<EstimateProps, "estimate"> & { onClose?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <Text
          role="badge"
          as="p"
          className="font-semibold uppercase tracking-wide text-muted-foreground"
        >
          Your estimate
        </Text>
        <Text
          role="price"
          aria-live="polite"
          className="font-extrabold tracking-tight text-primary"
        >
          {formatCents(estimate.subtotalCents)}
          <Text
            role="small"
            as="small"
            className="ml-1 font-semibold tracking-normal"
          >
            + GST
          </Text>
        </Text>
        <Text role="small" className="mt-1">
          <strong className="font-semibold text-foreground">
            About {formatDuration(estimate.time.billableMinutes)}
          </strong>{" "}
          with {estimate.time.cleaners} cleaners
        </Text>
      </div>
      {onClose && (
        <Button
          variant="secondary"
          aria-label="Close"
          onClick={onClose}
          className="w-11 shrink-0 rounded-full px-0"
        >
          <X aria-hidden />
        </Button>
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
              ? `rounded-full bg-accent px-3 py-1 ${textRoles.controlSmall.classes} font-semibold text-accent-foreground`
              : `rounded-full bg-muted px-3 py-1 ${textRoles.controlSmall.classes} font-semibold text-foreground`
          }
        >
          {item}
        </li>
      ))}
    </>
  );
}

function TimeWorking({ estimate }: Pick<EstimateProps, "estimate">) {
  const { time } = estimate;
  return (
    <Text
      role="small"
      as="details"
      className="rounded-lg border border-dashed border-border bg-background px-3 py-2.5 text-inherit"
    >
      {/* eslint-disable-next-line no-restricted-syntax -- hides the Safari details marker */}
      <summary className="cursor-pointer list-none font-bold text-accent-foreground [&::-webkit-details-marker]:hidden">
        <Info className="mr-2 inline size-3.5 align-middle" aria-hidden />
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
    </Text>
  );
}

function FinePrint() {
  return (
    <Text role="small" className="leading-relaxed">
      GST extra. {PRICING_DISPLAY.travelFee} travel fee outside Calgary
      (Airdrie, Chestermere, Cochrane, Okotoks, Strathmore). Final price depends
      on the actual time, billed in 15-minute steps.
    </Text>
  );
}

/** What gets cleaned, what you pay, and the working behind the time. */
function Details({ estimate, details }: EstimateProps) {
  const { rooms, extras } = estimateChips(details);
  return (
    <>
      <section aria-labelledby="clean-heading">
        <Text
          role="badge"
          as="h3"
          id="clean-heading"
          className="mb-2 font-bold uppercase tracking-wide text-muted-foreground"
        >
          What we&apos;ll clean
        </Text>
        <ul className="flex flex-wrap gap-1.5">
          <Chips items={rooms} tone="room" />
          <Chips items={extras} tone="extra" />
        </ul>
      </section>

      <section>
        <FieldGroupTitle>What you pay</FieldGroupTitle>
        <Text role="small" as="dl" className="text-inherit">
          {estimate.lines.map((line) => (
            <div key={line.key} className="flex justify-between gap-4 py-2">
              <dt>
                {line.label}
                {line.detail && (
                  <Text
                    role="small"
                    as="small"
                    className="mt-0.5 block font-medium"
                  >
                    {line.detail}
                    {line.key === "cleaning" &&
                      estimate.time.atMinimum &&
                      " (minimum)"}
                  </Text>
                )}
              </dt>
              <dd className="whitespace-nowrap font-semibold tabular-nums">
                {formatCents(line.cents)}
              </dd>
            </div>
          ))}
          <Text
            role="body"
            as="div"
            className="mt-2 flex justify-between gap-4 border-t border-border pt-3 font-extrabold text-inherit"
          >
            <dt>Estimate</dt>
            <dd className="tabular-nums">
              {formatCents(estimate.subtotalCents)}
            </dd>
          </Text>
        </Text>
      </section>

      <TimeWorking estimate={estimate} />
    </>
  );
}

export function EstimateCard({ estimate, details }: EstimateProps) {
  return (
    <aside
      aria-label="Your estimate"
      className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft"
    >
      <Heading estimate={estimate} />
      <Details estimate={estimate} details={details} />
      <FinePrint />

      <Text role="small" as="ul" className="space-y-1.5">
        {TRUST_POINTS.map((point) => (
          <li key={point} className="flex items-center gap-2">
            <CheckIcon className="size-4 shrink-0 text-primary" />
            {point}
          </li>
        ))}
      </Text>

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <div className="flex -space-x-3">
          {TEAM_PHOTOS.map((src) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={36}
              height={36}
              // eslint-disable-next-line no-restricted-syntax -- staff photo crop
              className="size-9 rounded-full border-2 border-card object-cover object-[center_25%]"
            />
          ))}
        </div>
        <Text role="small" className="leading-snug">
          <span className="block font-semibold text-foreground">
            Natalia &amp; Olena
          </span>
          will be the ones cleaning your home
        </Text>
      </div>
    </aside>
  );
}

export function EstimateBar({
  estimate,
  details,
  children,
}: EstimateProps & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const barClass =
    // eslint-disable-next-line no-restricted-syntax -- clears the home indicator
    "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-bar xl:hidden";

  return (
    <div className={barClass}>
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-w-0 flex-1 text-left"
        >
          <Text
            role="badge"
            className="flex items-center gap-1 font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Your estimate
            <Info aria-label="Show details" className="size-3.5 text-primary" />
          </Text>
          <span
            aria-live="polite"
            className="flex flex-wrap items-baseline gap-x-1.5"
          >
            <Text
              role="stat"
              as="span"
              className="font-extrabold tracking-tight"
            >
              {formatCents(estimate.subtotalCents)}
            </Text>
            <Text
              role="small"
              as="span"
              className="font-semibold text-foreground"
            >
              for {formatDuration(estimate.time.billableMinutes, "compact")}
            </Text>
          </span>
        </button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            // eslint-disable-next-line no-restricted-syntax -- keeps the dialog inside the screen
            className="max-h-[90vh] max-w-md gap-0 overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground sm:max-w-md"
          >
            <DialogTitle className="sr-only">Your estimate</DialogTitle>
            <div className="space-y-5 p-5">
              <Heading estimate={estimate} onClose={() => setOpen(false)} />
              <Details estimate={estimate} details={details} />
              <Text
                role="small"
                className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2.5 font-bold text-accent-foreground"
              >
                <CheckIcon className="size-4 shrink-0" /> No deposit. You pay
                after the clean.
              </Text>
              <FinePrint />
            </div>
          </DialogContent>
        </Dialog>
        {children}
      </div>
    </div>
  );
}
