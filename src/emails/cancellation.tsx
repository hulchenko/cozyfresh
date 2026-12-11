import { Button, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatDate } from "@/lib/business-calendar";
import { formatStartHour } from "@/lib/booking-wording";
import { COMPANY_URL } from "@/lib/constants";
import {
  CustomerSignoff,
  DetailRows,
  EmailShell,
  body,
  firstName,
  green,
  blockPrimaryButton,
  red,
} from "./layout";

interface CancellationEmailProps {
  booking: Booking;
}

export default function CancellationEmail({ booking }: CancellationEmailProps) {
  const bookingDate = formatDate(booking.booking_date, "long");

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
        accident or want a new day, reply to this email or book again.
      </Text>

      <Button
        href={`${COMPANY_URL}/book-service`}
        style={blockPrimaryButton(green)}
      >
        Pick a new day
      </Button>

      <CustomerSignoff />
    </EmailShell>
  );
}
