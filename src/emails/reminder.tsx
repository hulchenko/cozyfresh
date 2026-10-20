import { Button, Section, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate } from "@/lib/booking-utils";
import { COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import {
  Callout,
  CalloutLine,
  EmailShell,
  Tip,
  button,
  firstName,
  signoff,
} from "./layout";

interface ReminderEmailProps {
  booking: Booking;
  cancellationUrl: string;
}

export default function ReminderEmail({
  booking,
  cancellationUrl,
}: ReminderEmailProps) {
  const bookingDate = formatLongDate(booking.booking_date);

  return (
    <EmailShell
      preview="Your CozyFresh cleaning is tomorrow"
      heading={`See you tomorrow, ${firstName(booking.customer_name)}`}
      subheading="Just a friendly reminder about your cleaning."
    >
      <Callout>
        <CalloutLine strong>{bookingDate}</CalloutLine>
        <CalloutLine>{booking.customer_address}</CalloutLine>
      </Callout>

      <Tip>
        <strong>A few things that help</strong>
        <br />• Clear countertops and surfaces if you can.
        <br />• Put away anything valuable or fragile.
        <br />• Make sure we can get in.
        <br />• Tell us about anything you&apos;d like extra attention on.
      </Tip>

      <Section style={{ margin: "24px 0 0" }}>
        <Button href={cancellationUrl} style={button}>
          Need to cancel or reschedule?
        </Button>
      </Section>

      <Text style={signoff}>
        Questions or special requests? Text us at {COMPANY_PHONE_DISPLAY}.
        <br />
        See you soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
    </EmailShell>
  );
}
