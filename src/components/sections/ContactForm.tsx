"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactInput, contactSchema } from "@/lib/validation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const INPUT_CLASS =
  "h-11 bg-card px-3 pb-1 pt-[18px] aria-[invalid=true]:border-destructive";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="floating-field">
        {children}
        <Label htmlFor={id}>{label}</Label>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-[13px] text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ submitClassName }: { submitClassName?: string }) {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactInput) => {
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to send");

      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-3"
      aria-label="Contact form"
    >
      <Field id="name" label="Full name" error={errors.name?.message}>
        <Input
          className={INPUT_CLASS}
          id="name"
          autoComplete="name"
          spellCheck={false}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
      </Field>

      <Field id="email" label="Email" error={errors.email?.message}>
        <Input
          className={INPUT_CLASS}
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
      </Field>

      <Field id="phone" label="Phone (optional)" error={errors.phone?.message}>
        <Input
          className={INPUT_CLASS}
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder=" "
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          {...register("phone")}
        />
      </Field>

      <Field
        id="message"
        label="How can we help?"
        error={errors.message?.message}
      >
        <Textarea
          className={cn(INPUT_CLASS, "h-auto pt-6")}
          id="message"
          rows={3}
          placeholder=" "
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          {...register("message")}
        />
      </Field>

      <Button
        type="submit"
        size="lg"
        className={cn("w-full sm:w-auto", submitClassName)}
        disabled={status === "loading"}
        aria-busy={status === "loading"}
      >
        {status === "loading" ? "Sending…" : "Send Message"}
      </Button>

      {/* Status messages with aria-live for screen readers */}
      <div aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="text-[15px] text-success font-medium" role="status">
            Thanks! Your message was sent.
          </p>
        )}
        {status === "error" && (
          <p className="text-[15px] text-destructive font-medium" role="alert">
            Something went wrong. Please try again or call us.
          </p>
        )}
      </div>
    </form>
  );
}
