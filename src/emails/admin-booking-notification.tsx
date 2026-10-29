import { Link, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate, regularVisitValue } from "@/lib/booking-utils";
import { dialable } from "@/lib/phone";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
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
  link,
  signoff,
} from "./layout";

interface AdminBookingNotificationProps {
  booking: Booking;
}

export default function AdminBookingNotification({
  booking,
}: AdminBookingNotificationProps) {
  const bookingDate = formatLongDate(booking.booking_date);
  const repeat = regularVisitValue(booking.frequency);

  return (
    <EmailShell
      preview={`New booking from ${booking.customer_name} for ${bookingDate}`}
      heading={`New booking from ${booking.customer_name}`}
    >
      <Callout>
        <CalloutLine strong>{bookingDate}</CalloutLine>
        <CalloutLine>{booking.customer_address}</CalloutLine>
        <CalloutLine strong={repeat !== null}>
          {repeat ? `↻ Repeats: ${repeat}` : "Single visit"}
        </CalloutLine>
      </Callout>

      <DetailRows
        rows={[
          ["Customer", booking.customer_name],
          [
            "Email",
            <Link
              key="email"
              href={`mailto:${booking.customer_email}`}
              style={link}
            >
              {booking.customer_email}
            </Link>,
          ],
          [
            "Phone",
            <Link
              key="phone"
              href={`tel:${dialable(booking.customer_phone)}`}
              style={link}
            >
              {booking.customer_phone}
            </Link>,
          ],
        ]}
      />

      <SectionLabel>Estimate</SectionLabel>
      <EstimateLines booking={booking} />
      <Text style={signoff}>
        Estimated time: {formatEstimatedTime(booking.billable_hours)}
      </Text>

      <SectionLabel>Service list</SectionLabel>
      <ServiceList booking={booking} withType withVisit={false} />

      <AdminActions
        name={booking.customer_name}
        email={booking.customer_email}
        phone={booking.customer_phone}
        replySubject="Your CozyFresh booking"
      />
      <DashboardButton />

      <Text style={signoff}>
        Automated notification from the CozyFresh booking system.
      </Text>
    </EmailShell>
  );
}
