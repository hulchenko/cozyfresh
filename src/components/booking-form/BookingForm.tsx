"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { submitBooking } from "@/actions/booking";
import { useBookingForm } from "@/hooks/useBookingForm";
import { ContactFallback } from "@/components/ui/status-card";
import { ContactSection } from "@/components/booking-form/ContactSection";
import { DaySection, type DayMode } from "@/components/booking-form/DaySection";
import { ExtrasDialog } from "@/components/booking-form/ExtrasDialog";
import { HomeSection } from "@/components/booking-form/HomeSection";
import { OptionalButton } from "@/components/booking-form/OptionalButton";
import { RepeatSection } from "@/components/booking-form/RepeatSection";
import { NotesDialog } from "@/components/booking-form/NotesDialog";
import {
  EstimateBar,
  EstimateCard,
} from "@/components/booking-form/EstimateCard";
import { fromDateString, toDateString } from "@/lib/business-calendar";
import { countExtras, countNotes } from "@/lib/booking-form-summary";
import { estimate } from "@/lib/estimate";
import { trackLead } from "@/lib/meta-pixel";
import { Text } from "@/components/ui/text";

type Dialog = "extras" | "notes" | null;

interface BookingFormProps {
  unavailableDates: string[];
  nextAvailable: string | null;
}

/**
 * Next.js keeps a page the customer has left in memory, hidden, with all of
 * its state. A booking form must not work that way: leaving it throws the form
 * away, and coming back shows a new one, with the days as they are now.
 */
export function BookingForm(props: BookingFormProps) {
  const router = useRouter();
  const [visit, setVisit] = useState(0);
  const shown = useRef(false);

  useLayoutEffect(() => () => setVisit((count) => count + 1), []);
  useEffect(() => {
    if (shown.current) router.refresh();
    shown.current = true;
  }, [router]);

  return <BookingFormFields key={visit} {...props} />;
}

function BookingFormFields({
  unavailableDates,
  nextAvailable,
}: BookingFormProps) {
  const { formData, errors, updateField, clearErrors, validate } =
    useBookingForm();
  const router = useRouter();
  const [submitting, startSubmit] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [redirecting, setRedirecting] = useState(false);
  const [dayMode, setDayMode] = useState<DayMode>(
    nextAvailable ? "next" : "date"
  );
  const [dialog, setDialog] = useState<Dialog>(null);

  // "Next available" is a real date, so it travels like a picked one.
  const selectedDate =
    dayMode === "next" && nextAvailable
      ? fromDateString(nextAvailable)
      : formData.selectedDate;

  const changeDayMode = (mode: DayMode) => {
    setDayMode(mode);
    // The new choice may resolve a "pick a day" error.
    clearErrors("selectedDate");
  };

  const handleSubmit = () => {
    // Agreeing to the terms is the consent line under the button.
    const submission = { ...formData, selectedDate, termsAccepted: true };
    const found = validate(submission);
    if (found.customServiceDescription || found.customServiceMinutes) {
      setDialog("extras");
    }
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() =>
        document
          .querySelector('[aria-invalid="true"], [data-invalid="true"]')
          ?.scrollIntoView({ block: "center", behavior: "smooth" })
      );
      return;
    }
    const date = submission.selectedDate;
    if (!date) return;

    setSubmitError(undefined);
    startSubmit(async () => {
      try {
        const result = await submitBooking({
          ...submission,
          selectedDate: toDateString(date),
        });
        if ("error" in result) {
          setSubmitError(result.error);
          return;
        }
        setRedirecting(true);
        trackLead(result.token);
        router.push(`/thank-you/${result.token}`);
      } catch (error) {
        console.error("[Booking Form] Error:", error);
        setSubmitError("We could not send your booking. Please try again.");
      }
    });
  };

  const currentEstimate = estimate(formData);
  const busy = submitting || redirecting;

  const sendButton = (
    <button
      type="button"
      onClick={handleSubmit}
      disabled={busy}
      aria-label="Send my booking request"
      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 xl:flex-none xl:px-8"
    >
      {busy ? (
        <>
          <Loader2 className="size-5 animate-spin" />
          Sending...
        </>
      ) : (
        <>
          <span className="min-[480px]:hidden">Send request</span>
          <span className="hidden min-[480px]:inline">
            Send my booking request
          </span>
          <ArrowRight className="hidden size-5 min-[480px]:block" />
        </>
      )}
    </button>
  );

  return (
    <div
      data-booking-flow
      className="min-h-dvh bg-muted px-4 pb-28 pt-24 xl:pb-12"
    >
      <div className="mx-auto max-w-2xl xl:max-w-6xl">
        <h1 className="sr-only">Book your cleaning</h1>

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3">
            <Text role="subheading" as="h2">
              Tell us about your home
            </Text>

            <HomeSection
              formData={formData}
              errors={errors}
              updateField={updateField}
              extrasCount={countExtras(formData)}
              onOpenExtras={() => setDialog("extras")}
            />

            <DaySection
              mode={dayMode}
              onModeChange={changeDayMode}
              nextAvailable={nextAvailable}
              unavailableDates={unavailableDates}
              selectedDate={formData.selectedDate}
              onSelectDate={(date) => updateField("selectedDate", date)}
              error={errors.selectedDate}
              startHour={formData.startHour}
              onStartHourChange={(hour) => updateField("startHour", hour)}
            />

            <RepeatSection
              frequency={formData.frequency}
              onChange={(value) => updateField("frequency", value)}
            />

            <hr className="border-border" />

            <ContactSection
              formData={formData}
              errors={errors}
              updateField={updateField}
            />

            <OptionalButton
              title="Anything we should know?"
              hint="Parking, access, allergies"
              count={countNotes(formData)}
              onClick={() => setDialog("notes")}
            />

            {submitError && (
              <p className="text-sm text-destructive" role="alert">
                {submitError} <ContactFallback /> to book directly.
              </p>
            )}

            <p className="pt-1 text-center text-sm text-muted-foreground">
              By sending, you agree to our{" "}
              <a
                href="/terms"
                target="_blank"
                className="text-primary underline underline-offset-2"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                className="text-primary underline underline-offset-2"
              >
                Privacy Policy
              </a>
              .
            </p>

            <div className="hidden justify-end border-t border-border pt-5 xl:flex">
              {sendButton}
            </div>
          </div>

          <div className="hidden xl:block">
            <EstimateCard estimate={currentEstimate} details={formData} />
          </div>
        </div>
      </div>

      <EstimateBar estimate={currentEstimate} details={formData}>
        {sendButton}
      </EstimateBar>

      <ExtrasDialog
        open={dialog === "extras"}
        onClose={() => setDialog(null)}
        formData={formData}
        updateField={updateField}
        errors={errors}
        estimate={currentEstimate}
      />
      <NotesDialog
        open={dialog === "notes"}
        onClose={() => setDialog(null)}
        formData={formData}
        updateField={updateField}
      />
    </div>
  );
}
