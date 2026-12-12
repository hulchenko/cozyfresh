import { Link, Text } from "@react-email/components";
import { Booking } from "@/types/database";
import { formatDate } from "@/lib/business-calendar";
import { describeBooking } from "@/lib/booking-presentation";
import { dialable } from "@/lib/phone";
import {
  EmailBookingSummary,
  EmailGroupTitle,
  Rows,
} from "./email-booking-summary";
import { AdminActions, DashboardButton, EmailShell } from "./email-shell";
import { link, signoff } from "./email-styles";

interface AdminBookingNotificationProps {
  booking: Booking;
}

export default function AdminBookingNotification({
  booking,
}: AdminBookingNotificationProps) {
  const { groups, price } = describeBooking(booking);

  return (
    <EmailShell
      preview={`New booking from ${booking.customer_name} for ${formatDate(booking.booking_date, "long")}`}
      heading={`New booking from ${booking.customer_name}`}
    >
      <EmailGroupTitle>Customer</EmailGroupTitle>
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

      <EmailBookingSummary
        groups={[groups.visit, groups.cleaning, groups.instructions]}
        price={price}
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
