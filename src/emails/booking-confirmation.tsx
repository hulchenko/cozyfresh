import { Button, Section, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate, getServiceTypeLabel } from "@/lib/booking-utils";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
import { formatHomeSize } from "@/lib/pricing-config";
import { COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { EstimateLines } from "./estimate-lines";
import {
  Callout,
  CalloutLine,
  DetailRows,
  EmailShell,
  SectionLabel,
  ServiceList,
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
      subheading="Thanks for choosing CozyFresh. We'll look over your details and reach out if we have any questions."
    >
      <Callout>
        <CalloutLine strong>{bookingDate}</CalloutLine>
        <CalloutLine>{booking.customer_address}</CalloutLine>
      </Callout>

      <DetailRows
        rows={[
          ["Service", getServiceTypeLabel(booking.service_type)],
          [
            "Property",
            `${booking.bedrooms} bedrooms · ${booking.bathrooms} bathrooms · ${formatHomeSize(booking.square_footage)}`,
          ],
          ["Duration", `About ${formatEstimatedTime(booking.billable_hours)}`],
        ]}
      />

      <SectionLabel>Estimate</SectionLabel>
      <EstimateLines booking={booking} />
      <Text style={note}>
        These are estimates. The final price and time can shift a little
        depending on your home on the day.
      </Text>

      <SectionLabel>Service list</SectionLabel>
      <ServiceList booking={booking} />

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
        Questions? Text us at {COMPANY_PHONE_DISPLAY} or just reply to this
        email. We&apos;re happy to help.
        <br />
        Talk soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
    </EmailShell>
  );
}
