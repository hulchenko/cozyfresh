"use server";

import { Resend } from "resend";
import { contactSchema } from "@/lib/validation";
import {
  COMPANY_NAME,
  COMPANY_EMAIL,
  COMPANY_NOREPLY_EMAIL,
} from "@/lib/constants";
import ContactConfirmationEmail from "@/emails/contact-confirmation";

const resend = new Resend(process.env.RESEND_API_KEY);

export type ContactFormState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<"name" | "email" | "phone" | "message", string>>;
  values?: Record<"name" | "email" | "phone" | "message", string>;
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

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const errors: NonNullable<ContactFormState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof typeof values;
      errors[key] ??= issue.message;
    }
    return { status: "error", errors, values };
  }

  const { name, email, phone, message } = parsed.data;

  try {
    await Promise.all([
      resend.emails.send({
        from: `${COMPANY_NAME} <${COMPANY_NOREPLY_EMAIL}>`,
        to: COMPANY_EMAIL,
        replyTo: email,
        subject: `New message from ${name}`,
        text: [
          `Hi!`,
          ``,
          `You've got a new message from your website:`,
          ``,
          `---`,
          message,
          `---`,
          ``,
          `Contact Info:`,
          `• Name: ${name}`,
          `• Email: ${email}`,
          `• Phone: ${phone || "Not provided"}`,
          ``,
          `---`,
          `Tip: For booking requests, send customers to cozyfresh.ca/book-service`,
        ].join("\n"),
      }),
      resend.emails.send({
        from: `${COMPANY_NAME} <${COMPANY_NOREPLY_EMAIL}>`,
        to: email,
        subject: "We've received your message - CozyFresh",
        react: ContactConfirmationEmail({ name }),
      }),
    ]);
  } catch (e) {
    console.error(e);
    return { status: "error", values };
  }

  return { status: "success" };
}
