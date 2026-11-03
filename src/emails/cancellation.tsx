import { Button, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate, formatStartHour } from "@/lib/booking-utils";
import { COMPANY_URL } from "@/lib/constants";
import {
  DetailRows,
  EmailShell,
  PhoneLink,
  body,
  firstName,
  green,
  blockPrimaryButton,
  red,
  signoff,
} from "./layout";

interface CancellationEmailProps {
  booking: Booking;
}

export default function CancellationEmail({ booking }: CancellationEmailProps) {
  const bookingDate = formatLongDate(booking.booking_date);

  return (
    <EmailShell
      accent={red}
      preview="Your CozyFresh booking is cancelled"
      heading="Your booking is cancelled"
      subheading={`Hi ${firstName(booking.customer_name)}, here is the booking we cancelled.`}
    >
      <DetailRows
        rows={[
          ["Date", bookingDate],
          ["Start time", formatStartHour(booking.start_hour)],
          ["Address", booking.customer_address],
        ]}
      />

      <Text style={{ ...body, margin: "20px 0 24px" }}>
        We&apos;re sorry we won&apos;t see you this time. If you cancelled by
        accident or want to pick a new day, just reply or book again whenever
        you&apos;re ready.
      </Text>

      <Button href={`${COMPANY_URL}/book-service`} style={blockPrimaryButton(green)}>
        Pick a new day
      </Button>

      <Text style={signoff}>
        Questions? Text us at <PhoneLink /> or just reply to this email.
        <br />
        Hope to see you again soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
    </EmailShell>
  );
}
