import { Button, Section, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate } from "@/lib/booking-utils";
import { summarizeBooking } from "@/lib/booking-summary";
import { BookingSummaryView } from "./summary";
import {
  EmailShell,
  PhoneLink,
  Tip,
  button,
  firstName,
  note,
  signoff,
} from "./layout";

interface BookingConfirmationEmailProps {
  booking: Booking;
  cancellationUrl: string;
}

export default function BookingConfirmationEmail({
  booking,
  cancellationUrl,
}: BookingConfirmationEmailProps) {
  const bookingDate = formatLongDate(booking.booking_date);

  return (
    <EmailShell
      preview={`Your CozyFresh cleaning request for ${bookingDate} is in`}
      heading={`We got your request, ${firstName(booking.customer_name)}`}
      subheading="Thanks for choosing CozyFresh. Here is a summary of what you asked for."
    >
      <BookingSummaryView
        summary={summarizeBooking(booking)}
        groups={["visit", "cleaning", "instructions", "estimate"]}
      />
      <Text style={note}>
        These are estimates. The final price and time can shift a little
        depending on your home on the day.
      </Text>

      <Section style={{ margin: "24px 0" }}>
        <Tip>
          <strong>What happens next</strong>
          <br />• We&apos;ll review your request within 24 hours.
          <br />• We&apos;ll reach out to confirm your exact time.
          <br />• You&apos;ll get a friendly reminder the day before.
        </Tip>
      </Section>

      <Button href={cancellationUrl} style={button}>
        Cancel or reschedule
      </Button>

      <Text style={signoff}>
        Questions? Text us at <PhoneLink /> or just reply to this email.
        We&apos;re happy to help.
        <br />
        Talk soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
    </EmailShell>
  );
}
