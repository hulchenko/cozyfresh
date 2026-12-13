"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { sendContactMessage, type ContactFormState } from "@/actions/contact";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { trackContact } from "@/lib/meta-pixel";
import { LIMITS } from "@/lib/validation";
import { Text } from "@/components/ui/text";

const INITIAL_STATE: ContactFormState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" loading={pending}>
      {pending ? "Sending…" : "Send message"}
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
      <Field
        id="name"
        label="Full name"
        error={errors.name}
        required
        name="name"
        maxLength={LIMITS.name}
        autoComplete="name"
        spellCheck={false}
        defaultValue={values?.name}
      />
      <Field
        id="email"
        label="Email"
        error={errors.email}
        required
        name="email"
        type="email"
        inputMode="email"
        maxLength={LIMITS.email}
        autoComplete="email"
        spellCheck={false}
        defaultValue={values?.email}
      />
      <Field
        id="phone"
        label="Phone (optional)"
        error={errors.phone}
        name="phone"
        type="tel"
        inputMode="tel"
        maxLength={LIMITS.phone}
        autoComplete="tel"
        defaultValue={values?.phone}
      />
      <Field
        id="message"
        label="How can we help?"
        error={errors.message}
        required
        multiline
        rows={3}
        name="message"
        maxLength={LIMITS.message}
        defaultValue={values?.message}
      />

      {/* Honeypot: invisible to people and screen readers, bots fill it in. */}
      {/* eslint-disable-next-line no-restricted-syntax -- the field sits off screen so a bot can still fill it */}
      <div aria-hidden="true" className="absolute left-[-9999px]">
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
          <Text
            role="small"
            className="text-primary font-medium"
            ariaRole="status"
          >
            Thanks! Your message was sent.
          </Text>
        )}
        {!pending && state.status === "error" && !state.errors && (
          <Text
            role="small"
            className="text-destructive font-medium"
            ariaRole="alert"
          >
            {state.formError ??
              "Something went wrong. Please try again or call us."}
          </Text>
        )}
      </div>
    </form>
  );
}
