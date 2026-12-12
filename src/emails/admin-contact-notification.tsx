import { Link, Text } from "@react-email/components";
import { emailColors } from "@/lib/tokens";
import { COMPANY_TIMEZONE, COMPANY_URL } from "@/lib/constants";
import { dialable } from "@/lib/phone";
import {
  AdminActions,
  Callout,
  DashboardButton,
  DetailRows,
  EmailShell,
  Tip,
} from "./email-shell";
import { link } from "./email-styles";

interface AdminContactNotificationProps {
  name: string;
  email: string;
  phone?: string;
  message: string;
  receivedAt?: Date;
}

export default function AdminContactNotification({
  name,
  email,
  phone,
  message,
  receivedAt = new Date(),
}: AdminContactNotificationProps) {
  const receivedLabel = receivedAt.toLocaleString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: COMPANY_TIMEZONE,
  });

  return (
    <EmailShell
      preview={message.slice(0, 120)}
      heading={`New message from ${name}`}
      subheading={receivedLabel}
    >
      <Callout>
        <Text style={quoteText}>{message}</Text>
      </Callout>

      <DetailRows
        rows={[
          ["Name", name],
          [
            "Email",
            <Link key="email" href={`mailto:${email}`} style={link}>
              {email}
            </Link>,
          ],
          [
            "Phone",
            phone ? (
              <Link key="phone" href={`tel:${dialable(phone)}`} style={link}>
                {phone}
              </Link>
            ) : (
              <span key="phone" style={{ color: emailColors.mutedForeground }}>
                Not provided
              </span>
            ),
          ],
        ]}
      />

      <AdminActions
        name={name}
        email={email}
        phone={phone}
        replySubject="Re: Your message to CozyFresh"
      />

      <Tip>
        <strong>Booking request?</strong> Send them to{" "}
        <Link href={`${COMPANY_URL}/book-service`} style={link}>
          cozyfresh.ca/book-service
        </Link>{" "}
        for an instant price and time slot.
      </Tip>

      <DashboardButton />
    </EmailShell>
  );
}

const quoteText = {
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "12px 0",
  whiteSpace: "pre-wrap" as const,
};
