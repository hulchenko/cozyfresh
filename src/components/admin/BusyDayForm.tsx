"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addManualBlockAction } from "@/actions/admin";
import { Calendar, getBookableRange } from "@/components/ui/calendar";
import { toDateString } from "@/lib/business-calendar";
import { Input } from "@/components/ui/input";

interface BusyDayFormProps {
  /** YYYY-MM-DD dates that have an active website booking. */
  bookedDates: string[];
  /** YYYY-MM-DD dates already marked busy. */
  blockedDates: string[];
}

function fromDateStrings(dates: string[]) {
  return dates.map((value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  });
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-3 rounded-full ${className}`} aria-hidden />
      {label}
    </span>
  );
}

export function BusyDayForm({ bookedDates, blockedDates }: BusyDayFormProps) {
  const [selected, setSelected] = useState<Date>();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const booked = fromDateStrings(bookedDates);
  const blocked = fromDateStrings(blockedDates);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { to: lastDay } = getBookableRange();

  const submit = (date: Date) => {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await addManualBlockAction(
          toDateString(date),
          note.trim() || null
        );
        if (result.error) {
          setError(result.error);
          return;
        }
        setSelected(undefined);
        setNote("");
      } catch (e) {
        console.error("[Admin] Failed to add blocked day:", e);
        setError("Could not add busy day.");
      }
    });
  };

  const label = selected
    ? selected.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (selected) submit(selected);
      }}
    >
      <div>
        <div className="rounded-xl border border-border bg-card p-2 sm:p-4">
          <Calendar
            wrapperClassName="w-full"
            className="[--rdp-day_button-width:72px]!"
            mode="single"
            selected={selected}
            onSelect={setSelected}
            disabled={[
              { before: today },
              { after: lastDay },
              ...booked,
              ...blocked,
            ]}
            modifiers={{ booked, blocked }}
            modifiersClassNames={{
              booked: "rdp-booked",
              blocked: "rdp-blocked",
            }}
            startMonth={today}
            endMonth={lastDay}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          <Legend className="bg-primary/25" label="Has a booking" />
          <Legend className="bg-highlight" label="Marked busy" />
          <Legend className="border-2 border-primary" label="Selected" />
        </div>
      </div>

      <Input
        type="text"
        aria-label="Note (optional)"
        placeholder="Note (optional) — e.g. Instagram, Phone"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className="h-11 bg-card border-border text-foreground text-sm md:text-sm"
      />

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending || !selected}
        className="w-full"
      >
        {pending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : label ? (
          `Mark ${label} busy`
        ) : (
          "Select a day"
        )}
      </Button>
    </form>
  );
}
