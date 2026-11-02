import { Link, Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatLongDate } from "@/lib/booking-utils";
import { summarizeBooking } from "@/lib/booking-summary";
import { dialable } from "@/lib/phone";
import { BookingSummaryView, GroupTitle, Rows } from "./summary";
import {
  AdminActions,
  DashboardButton,
  EmailShell,
  link,
  signoff,
} from "./layout";

interface AdminBookingNotificationProps {
  booking: Booking;
}

export default function AdminBookingNotification({
  booking,
}: AdminBookingNotificationProps) {
  return (
    <EmailShell
      preview={`New booking from ${booking.customer_name} for ${formatLongDate(booking.booking_date)}`}
      heading={`New booking from ${booking.customer_name}`}
    >
      <GroupTitle>Customer</GroupTitle>
      <Rows
        rows={[
          ["Name", booking.customer_name],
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

      <BookingSummaryView
        summary={summarizeBooking(booking)}
        groups={["visit", "cleaning", "instructions", "estimate"]}
      />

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
