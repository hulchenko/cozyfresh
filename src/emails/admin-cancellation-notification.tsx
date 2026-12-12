import { Link, Text } from "@react-email/components";
import { Booking } from "@/types/database";
import { formatDate } from "@/lib/business-calendar";
import { formatStartHour } from "@/lib/booking-wording";
import { describeBooking } from "@/lib/booking-presentation";
import { dialable } from "@/lib/phone";
import { EmailBookingSummary } from "./email-booking-summary";
import {
  AdminActions,
  Callout,
  CalloutLine,
  DashboardButton,
  DetailRows,
  EmailShell,
  Tip,
} from "./email-shell";
import { link, red, signoff } from "./email-styles";

interface AdminCancellationNotificationProps {
  booking: Booking;
}

export default function AdminCancellationNotification({
  booking,
}: AdminCancellationNotificationProps) {
  const bookingDate = formatDate(booking.booking_date, "long");
  const { groups, price } = describeBooking(booking);

  return (
    <EmailShell
      accent={red}
      preview={`${booking.customer_name} cancelled their ${bookingDate} booking`}
      heading={`${booking.customer_name} cancelled`}
    >
      <Callout accent={red}>
        <CalloutLine strong>
          Was booked for {bookingDate} at {formatStartHour(booking.start_hour)}
        </CalloutLine>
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

      <EmailBookingSummary
        groups={[groups.cleaning, groups.instructions]}
        price={price}
      />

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
