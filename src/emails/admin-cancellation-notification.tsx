import { Link, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate } from "@/lib/booking-utils";
import { dialable } from "@/lib/phone";
import { EstimateLines } from "./estimate-lines";
import {
  AdminActions,
  Callout,
  CalloutLine,
  DashboardButton,
  DetailRows,
  EmailShell,
  SectionLabel,
  ServiceList,
  Tip,
  link,
  red,
  signoff,
} from "./layout";

interface AdminCancellationNotificationProps {
  booking: Booking;
}

export default function AdminCancellationNotification({
  booking,
}: AdminCancellationNotificationProps) {
  const bookingDate = formatLongDate(booking.booking_date);

  return (
    <EmailShell
      accent={red}
      preview={`${booking.customer_name} cancelled their ${bookingDate} booking`}
      heading={`${booking.customer_name} cancelled`}
    >
      <Callout accent={red}>
        <CalloutLine strong>Was booked for {bookingDate}</CalloutLine>
        <CalloutLine>{booking.customer_address}</CalloutLine>
      </Callout>

      {booking.late_cancellation && (
        <Tip warn>
          <strong>Late cancellation.</strong> Less than 24 hours&apos; notice,
          so the minimum charge may apply.
        </Tip>
      )}

      <DetailRows
        rows={[
          ["Customer", booking.customer_name],
          [
            "Email",
            <Link
              key="email"
              href={`mailto:${booking.customer_email}`}
              style={{ ...link, color: red }}
            >
              {booking.customer_email}
            </Link>,
          ],
          [
            "Phone",
            <Link
              key="phone"
              href={`tel:${dialable(booking.customer_phone)}`}
              style={{ ...link, color: red }}
            >
              {booking.customer_phone}
            </Link>,
          ],
        ]}
      />

      <SectionLabel>Estimate</SectionLabel>
      <EstimateLines booking={booking} />

      <SectionLabel>Service list</SectionLabel>
      <ServiceList booking={booking} withType />

      <AdminActions
        name={booking.customer_name}
        email={booking.customer_email}
        phone={booking.customer_phone}
        replySubject="Your CozyFresh booking"
        accent={red}
      />
      <DashboardButton accent={red} />

      <Text style={signoff}>
        Automated notification from the CozyFresh booking system.
      </Text>
    </EmailShell>
  );
}
