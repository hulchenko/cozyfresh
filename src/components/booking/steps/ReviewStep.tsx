"use client";

import type { ReactNode } from "react";
import { BookingFormData, BookingStep, FormErrors } from "@/types/booking";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import { CITY_LABELS } from "@/lib/pricing-config";
import { formatHomeSize } from "@/lib/pricing-config";
import {
  FREQUENCY_LABELS,
  getRecurringFrequency,
  getServiceTypeLabel,
} from "@/lib/booking-utils";
import { EstimateSummary } from "../RunningEstimate";
import { ErrorMessage } from "../ErrorMessage";
import { Edit2 } from "lucide-react";

interface ReviewStepProps {
  formData: BookingFormData;
  jumpToStep: (step: BookingStep) => void;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
  errors: FormErrors;
}

type Row = [label: string, value: ReactNode];

function formatDate(date: Date | null) {
  if (!date) return "Not selected";
  return date.toLocaleDateString("en-CA", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Section({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary/80"
        >
          <Edit2 className="size-3.5" aria-hidden />
          Edit
        </button>
      </div>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words text-right text-foreground">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ReviewStep({
  formData,
  jumpToStep,
  updateField,
  errors,
}: ReviewStepProps) {
  const pricing = calculateBookingPrice(formData);
  const { furnitureCleaning } = formData;
  const recurring = getRecurringFrequency(formData);

  const serviceRows: Row[] = [
    ["Service type", getServiceTypeLabel(formData.serviceType)],
    ...(recurring
      ? [["Regular visits", FREQUENCY_LABELS[recurring]] as Row]
      : []),
    ["Home size", formatHomeSize(formData.squareFootage)],
    ["Bedrooms", formData.bedrooms],
    ["Bathrooms", formData.bathrooms],
    ["Kitchens", formData.kitchens],
    ...(formData.windows > 0
      ? [["Interior windows", formData.windows] as Row]
      : []),
    [
      "Pet hair",
      <span key="pet" className="capitalize">
        {formData.petHairLevel}
      </span>,
    ],
  ];

  const addOnCandidates: Array<Row | false> = [
    formData.hasBasement && ["Basement", "Included"],
    formData.hasLaundryRoom && ["Laundry room", "Included"],
    formData.staircases > 0 && ["Staircases", formData.staircases],
    formData.cleanFridge && ["Fridge deep clean", "Included"],
    formData.cleanOven && ["Oven deep clean", "Included"],
    formData.blindsWindows > 0 && ["Blinds/Curtains", formData.blindsWindows],
    formData.bedsheetChanges > 0 && [
      "Bedsheet changes",
      formData.bedsheetChanges,
    ],
    furnitureCleaning.oneSeater > 0 && [
      "1-Seater",
      furnitureCleaning.oneSeater,
    ],
    furnitureCleaning.twoSeater > 0 && [
      "2-Seater",
      furnitureCleaning.twoSeater,
    ],
    furnitureCleaning.threeSeater > 0 && [
      "3-Seater",
      furnitureCleaning.threeSeater,
    ],
    furnitureCleaning.chair > 0 && ["Chair", furnitureCleaning.chair],
  ];
  const addOnRows = addOnCandidates.filter((row): row is Row => !!row);

  const noteRows: Row[] = [
    formData.parking && (["Parking", formData.parking] as Row),
    formData.accessDetails && (["Access", formData.accessDetails] as Row),
    formData.additionalNotes && (["Notes", formData.additionalNotes] as Row),
  ].filter((row): row is Row => !!row);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          One last look
        </h2>
        <p className="text-muted-foreground">
          Check everything, then send your request.
        </p>
      </div>

      <Section
        title="Service Details"
        onEdit={() => jumpToStep(BookingStep.SERVICE_DETAILS)}
      >
        <Rows rows={serviceRows} />
      </Section>

      {addOnRows.length > 0 && (
        <Section
          title="Add-Ons & Extras"
          onEdit={() => jumpToStep(BookingStep.ADD_ONS)}
        >
          <Rows rows={addOnRows} />
        </Section>
      )}

      <Section
        title="Booking Date"
        onEdit={() => jumpToStep(BookingStep.DATE_TIME)}
      >
        <Rows rows={[["Date", formatDate(formData.selectedDate)]]} />
        <p className="border-t border-border pt-3 text-xs text-muted-foreground">
          We&apos;ll contact you to confirm the exact time after your booking.
        </p>
      </Section>

      <Section
        title="Contact Information"
        onEdit={() => jumpToStep(BookingStep.CONTACT)}
      >
        <Rows
          rows={[
            ["Name", formData.name],
            ["Email", formData.email],
            ["Phone", formData.phone],
            ["City", CITY_LABELS[formData.city]],
            ["Address", formData.address],
          ]}
        />
        {noteRows.length > 0 && (
          <div className="border-t border-border pt-3">
            <Rows rows={noteRows} />
          </div>
        )}
      </Section>

      <EstimateSummary breakdown={pricing} />

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4">
        <input
          type="checkbox"
          checked={formData.termsAccepted}
          onChange={(e) => updateField("termsAccepted", e.target.checked)}
          className="mt-0.5 size-5 rounded border-border bg-muted text-primary focus:ring-primary focus:ring-offset-0"
        />
        <span className="text-sm text-foreground">
          I agree to the&nbsp;
          <a
            href="/terms"
            target="_blank"
            className="text-primary hover:underline"
          >
            Terms of Service
          </a>
          &nbsp;and&nbsp;
          <a
            href="/privacy"
            target="_blank"
            className="text-primary hover:underline"
          >
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <ErrorMessage message={errors.termsAccepted} />
    </div>
  );
}
