"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitBooking } from "@/actions/booking";
import { useBookingForm } from "@/hooks/useBookingForm";
import { ContactFallback } from "@/components/ui/status-card";
import { ContactSection } from "@/components/booking-form/ContactSection";
import { DaySection, type DayMode } from "@/components/booking-form/DaySection";
import {
  ClosedDaysContext,
  type ClosedDays,
} from "@/components/booking-form/closed-days";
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
  /** Streams into the next-available date line. */
  closedDays: ReactNode;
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

function BookingFormFields({ closedDays }: BookingFormProps) {
  const { formData, errors, updateField, clearErrors, validate } =
    useBookingForm();
  const router = useRouter();
  const [submitting, startSubmit] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [redirecting, setRedirecting] = useState(false);
  const [closed, setClosed] = useState<ClosedDays | null>(null);
  const [dayMode, setDayMode] = useState<DayMode>("next");
  const [dialog, setDialog] = useState<Dialog>(null);
  const sawClosedDays = useRef(false);
  const acceptClosedDays = useCallback((next: ClosedDays) => {
    setClosed(next);
    if (sawClosedDays.current) return;
    sawClosedDays.current = true;
    setDayMode(next.nextAvailable ? "next" : "date");
  }, []);

  // "Next available" is a real date, so it travels like a picked one.
  const nextAvailable = closed?.nextAvailable ?? null;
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
    <Button
      onClick={handleSubmit}
      loading={busy}
      aria-label="Send my booking request"
      className="flex-1 xl:flex-none xl:px-8"
    >
      {busy ? (
        "Sending..."
      ) : (
        <>
          <span className="min-[480px]:hidden">Send request</span>
          <span className="hidden min-[480px]:inline">
            Send my booking request
          </span>
          <ArrowRight className="hidden size-5 min-[480px]:block" />
        </>
      )}
    </Button>
  );

  return (
    <ClosedDaysContext.Provider value={acceptClosedDays}>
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
                pending={closed === null}
                dateLine={closedDays}
                nextAvailable={nextAvailable}
                unavailableDates={closed?.unavailableDates ?? []}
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
                <Text
                  role="small"
                  className="text-destructive"
                  ariaRole="alert"
                >
                  {submitError} <ContactFallback /> to book directly.
                </Text>
              )}

              <Text role="small" className="pt-1 text-center">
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
              </Text>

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
    </ClosedDaysContext.Provider>
  );
}
