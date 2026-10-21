"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { sendContactMessage, type ContactFormState } from "@/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { trackContact } from "@/lib/meta-pixel";
import { LIMITS } from "@/lib/validation";
import { cn } from "@/lib/utils";

const INITIAL_STATE: ContactFormState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      className="h-14 w-full text-lg font-bold"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? "Sending…" : "Send Message"}
    </Button>
  );
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    INITIAL_STATE
  );
  useEffect(() => {
    if (state.status === "success") trackContact("form");
  }, [state]);

  // The last result stays in `state` until the next submit resolves, so hide it
  // while a retry is in flight.
  const errors = pending ? {} : (state.errors ?? {});
  const values = state.values;

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-3"
      aria-label="Contact form"
    >
      <FloatingField id="name" label="Full name" error={errors.name}>
        <Input
          className={FLOATING_INPUT_CLASS}
          id="name"
          maxLength={LIMITS.name}
          autoComplete="name"
          spellCheck={false}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          name="name"
          defaultValue={values?.name}
        />
      </FloatingField>

      <FloatingField id="email" label="Email" error={errors.email}>
        <Input
          className={FLOATING_INPUT_CLASS}
          id="email"
          maxLength={LIMITS.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          name="email"
          defaultValue={values?.email}
        />
      </FloatingField>

      <FloatingField id="phone" label="Phone (optional)" error={errors.phone}>
        <Input
          className={FLOATING_INPUT_CLASS}
          id="phone"
          maxLength={LIMITS.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder=" "
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          name="phone"
          defaultValue={values?.phone}
        />
      </FloatingField>

      <FloatingField
        id="message"
        label="How can we help?"
        error={errors.message}
      >
        <Textarea
          className={cn(FLOATING_INPUT_CLASS, "h-auto pt-6")}
          id="message"
          maxLength={LIMITS.message}
          rows={3}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          name="message"
          defaultValue={values?.message}
        />
      </FloatingField>

      {/* Honeypot: invisible to people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <SubmitButton />

      {/* Status messages with aria-live for screen readers */}
      <div aria-live="polite" aria-atomic="true">
        {!pending && state.status === "success" && (
          <p className="text-[15px] text-success font-medium" role="status">
            Thanks! Your message was sent.
          </p>
        )}
        {!pending && state.status === "error" && !state.errors && (
          <p className="text-[15px] text-destructive font-medium" role="alert">
            {state.formError ??
              "Something went wrong. Please try again or call us."}
          </p>
        )}
      </div>
    </form>
  );
}
