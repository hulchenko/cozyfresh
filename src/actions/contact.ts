"use server";

import { contactSchema } from "@/lib/validation";
import { CONTACT_LIMIT, countHits, recordHit } from "@/lib/rate-limit";
import {
  sendAdminContactNotification,
  sendContactConfirmation,
} from "@/lib/mailer";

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
    await sendAdminContactNotification({ name, email, phone, message });
  } catch (error) {
    console.error("[Contact] Could not send the message:", error);
    return { status: "error", values };
  }

  try {
    await sendContactConfirmation({ name, email });
  } catch (error) {
    console.error("[Contact] Confirmation to the sender failed:", error);
  }

  return { status: "success" };
}
