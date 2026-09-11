"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactInput, contactSchema } from "@/lib/validation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessengerCta } from "@/components/ui/MessengerCta";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

function ContactForm() {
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
      className="space-y-6"
      aria-label="Contact form"
    >
      <div className="space-y-2">
        <Label htmlFor="name">
          Full name
          <span className="ml-1 text-error" aria-label="required">
            *
          </span>
        </Label>
        <Input
          id="name"
          autoComplete="name"
          spellCheck={false}
          placeholder="e.g. Alex Taylor"
          aria-required="true"
          aria-invalid={errors.name ? "true" : "false"}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        {errors.name && (
          <p
            id="name-error"
            className="text-base text-destructive"
            role="alert"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">
          Email
          <span className="ml-1 text-error" aria-label="required">
            *
          </span>
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="e.g. alex@example.com"
          aria-required="true"
          aria-invalid={errors.email ? "true" : "false"}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p
            id="email-error"
            className="text-base text-destructive"
            role="alert"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          type="tel"
          autoComplete="tel"
          placeholder="403-123-4567"
          {...register("phone")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">
          Message
          <span className="ml-1 text-error" aria-label="required">
            *
          </span>
        </Label>
        <Textarea
          id="message"
          rows={6}
          placeholder="How can we help you? Ask us about our services, pricing, availability, or any other questions..."
          aria-required="true"
          aria-invalid={errors.message ? "true" : "false"}
          aria-describedby={errors.message ? "message-error" : undefined}
          {...register("message")}
        />
        {errors.message && (
          <p
            id="message-error"
            className="text-base text-destructive"
            role="alert"
          >
            {errors.message.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full sm:w-auto"
        disabled={status === "loading"}
        aria-busy={status === "loading"}
      >
        {status === "loading" ? "Sending…" : "Send Message"}
      </Button>

      {/* Status messages with aria-live for screen readers */}
      <div aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="text-base font-medium text-success" role="status">
            Thanks! Your message was sent.
          </p>
        )}
        {status === "error" && (
          <p className="text-base font-medium text-destructive" role="alert">
            Something went wrong. Please try again or call us.
          </p>
        )}
      </div>
    </form>
  );
}

export function ContactSection() {
  return (
    <section className={SECTION.padding} aria-labelledby="contact-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2 id="contact-heading" className={TYPOGRAPHY.h2}>
            Have{" "}
            <span className={HIGHLIGHT.wrapper}>
              Questions?
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={`${TYPOGRAPHY.subtitle} mb-6`}>
            Need help or have questions before booking? We&apos;re here to help!
          </p>
          <div className="flex justify-center">
            <MessengerCta />
          </div>
        </div>

        {/* Contact Form */}
        <div className="mx-auto mb-12 max-w-2xl">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
