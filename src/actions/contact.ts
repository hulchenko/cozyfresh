"use server";

import { Resend } from "resend";
import { contactSchema } from "@/lib/validation";
import {
  ADMIN_EMAIL,
  FROM_EMAIL,
  uniqueEmailHeaders,
} from "@/lib/email-config";
import { CONTACT_LIMIT, countHits, recordHit } from "@/lib/rate-limit";
import ContactConfirmationEmail from "@/emails/contact-confirmation";
import AdminContactNotification from "@/emails/admin-contact-notification";

const resend = new Resend(process.env.RESEND_API_KEY);

type Field = "name" | "email" | "phone" | "message";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<Field, string>>;
  formError?: string;
  values?: Record<Field, string>;
};

function readField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Resend reports most failures in `error` instead of throwing. */
async function deliver(payload: Parameters<typeof resend.emails.send>[0]) {
  const { error } = await resend.emails.send(payload);
  if (error) throw new Error(`Resend error: ${error.message}`);
}

export async function sendContactMessage(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const values = {
    name: readField(formData, "name"),
    email: readField(formData, "email"),
    phone: readField(formData, "phone"),
    message: readField(formData, "message"),
  };

  // A bot filled the hidden field: look like success, send and record nothing.
  if (readField(formData, "website").trim() !== "") {
    return { status: "success" };
  }

  const parsed = contactSchema.safeParse({ ...values });
  if (!parsed.success) {
    const errors: NonNullable<ContactFormState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as Field;
      errors[key] ??= issue.message;
    }
    return { status: "error", errors, values };
  }

  const { name, email, phone, message } = parsed.data;

  try {
    const bucket = `contact:${email}`;
    if (
      (await countHits(bucket, CONTACT_LIMIT.windowSeconds)) >=
      CONTACT_LIMIT.max
    ) {
      return {
        status: "error",
        formError:
          "You've sent too many messages in the last hour. Please try again later or text us.",
        values,
      };
    }
    await recordHit(bucket);

    // The business email is the one that matters: if it fails, nothing is sent
    // and the visitor is asked to retry.
    await deliver({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: ADMIN_EMAIL,
      replyTo: email,
      subject: `New message from ${name.replace(/\s+/g, " ").trim()}`,
      react: AdminContactNotification({ name, email, phone, message }),
    });
  } catch (error) {
    console.error("[Contact] Could not send the message:", error);
    return { status: "error", values };
  }

  try {
    await deliver({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: email,
      subject: "We've received your message - CozyFresh",
      react: ContactConfirmationEmail({ name }),
    });
  } catch (error) {
    console.error("[Contact] Confirmation to the sender failed:", error);
  }

  return { status: "success" };
}
