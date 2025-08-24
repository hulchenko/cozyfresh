"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactInput, contactSchema } from "@/lib/validation";
import { useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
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
    } catch (e) {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-describedby="formHelp">
      <div>
        <label htmlFor="name">
          Name<span className="text-red-500">*</span>
        </label>
        <input id="name" autoComplete="name" {...register("name")} />
        {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <label htmlFor="email">
          Email<span className="text-red-500">*</span>
        </label>
        <input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="phone">Phone</label>
          <input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
        </div>
        <div>
          <label htmlFor="date">Requested Date</label>
          <input id="date" type="date" {...register("date")} className="cursor-pointer" />
        </div>
      </div>
      <div>
        <label htmlFor="message">
          Message<span className="text-red-500">*</span>
        </label>
        <textarea id="message" rows={6} {...register("message")} />
        {errors.message && <p className="text-sm text-red-600 mt-1">{errors.message.message}</p>}
      </div>

      <button className="btn btn-primary" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Send Message"}
      </button>

      {status === "success" && <p className="text-green-700">Thanks! Your message was sent.</p>}
      {status === "error" && <p className="text-red-700">Something went wrong. Please try again or call us.</p>}
    </form>
  );
}
