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
    const { name, email, phone, date, time, message } = parsed.data;

    const to = process.env.CONTACT_TO || COMPANY_EMAIL;

    // Format date and time for better readability
    let dateTimeText = "Not specified";
    if (date && time) {
      const dateObj = new Date(date);
      const formattedDate = dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      // Convert 24h time to 12h format
      const [hours, minutes] = time.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 || 12;
      dateTimeText = `${formattedDate} at ${hour12}:${minutes} ${ampm}`;
    } else if (date) {
      const dateObj = new Date(date);
      dateTimeText = dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } else if (time) {
      const [hours, minutes] = time.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 || 12;
      dateTimeText = `${hour12}:${minutes} ${ampm}`;
    }

    await resend.emails.send({
      from: `${COMPANY_NAME} <${COMPANY_NOREPLY_EMAIL}>`,
      to,
      replyTo: email,
      subject: `🧹 New Booking Request from ${name}`,
      text: [
        "=".repeat(50),
        "📋 NEW BOOKING REQUEST",
        "=".repeat(50),
        "",
        "👤 CUSTOMER INFORMATION:",
        `   Name: ${name}`,
        `   Email: ${email}`,
        `   Phone: ${phone || "Not provided"}`,
        "",
        "📅 REQUESTED DATE & TIME:",
        `   ${dateTimeText}`,
        "",
        "💬 MESSAGE:",
        message,
        "",
      ].join("\n"),
    });

    return NextResponse.json({ ok: true, message: "Sent" }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Email send failed" }, { status: 500 });
  }
}
