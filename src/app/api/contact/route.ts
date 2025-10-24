import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/validation";
import { COMPANY_NAME, COMPANY_EMAIL, COMPANY_NOREPLY_EMAIL } from "@/lib/constants";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 });
    }
    const { name, email, phone, message } = parsed.data;

    await resend.emails.send({
      from: `${COMPANY_NAME} <${COMPANY_NOREPLY_EMAIL}>`,
      to: COMPANY_EMAIL,
      replyTo: email,
      subject: `New message from ${name}`,
      text: [
        `Hi there!`,
        ``,
        `You've got a new message from your website:`,
        ``,
        message,
        ``,
        `Contact Info:`,
        `• Name: ${name}`,
        `• Email: ${email}`,
        `• Phone: ${phone || "Not provided"}`,
        ``,
        `---`,
        `Tip: For booking requests, send customers to cozyfresh.ca/book`,
      ].join("\n"),
    });

    return NextResponse.json({ ok: true, message: "Sent" }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Email send failed" }, { status: 500 });
  }
}
