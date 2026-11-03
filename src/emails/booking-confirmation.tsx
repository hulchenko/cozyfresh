import { Button, Section, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate } from "@/lib/booking-utils";
import { summarizeBooking } from "@/lib/booking-summary";
import { BookingSummaryView } from "./summary";
import {
  EmailShell,
  PhoneLink,
  blockButton,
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

      <Section style={{ margin: "24px 0 0" }}>
        <Button href={cancellationUrl} style={blockButton}>
          Need to cancel or reschedule?
        </Button>
      </Section>

      <Text style={signoff}>
        Questions? Text us at <PhoneLink /> or just reply to this email.
        We&apos;re happy to help.
        <br />
        Talk soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>

      <Text
        style={{
          ...note,
          fontSize: "11px",
          lineHeight: "1.5",
          margin: "24px 0 0",
        }}
      >
        Please keep your home safe for our team. If we find a hazard when we
        arrive, we may need to deny the service. Examples are pests, human or
        animal waste, mold, or biohazards. Our team uses the same equipment in
        many homes, so we must keep it clean.
      </Text>
    </EmailShell>
  );
}
