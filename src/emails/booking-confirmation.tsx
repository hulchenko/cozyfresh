import { Button, Section, Text } from "@react-email/components";
import { Booking } from "@/types/database";
import { formatDate } from "@/lib/business-calendar";
import { describeBooking } from "@/lib/booking-presentation";
import { EmailBookingSummary } from "./email-booking-summary";
import { CustomerSignoff, EmailShell, firstName } from "./email-shell";
import { blockButton, note } from "./email-styles";

interface BookingConfirmationEmailProps {
  booking: Booking;
  cancellationUrl: string;
}

export default function BookingConfirmationEmail({
  booking,
  cancellationUrl,
}: BookingConfirmationEmailProps) {
  const bookingDate = formatDate(booking.booking_date, "long");
  const { groups, price } = describeBooking(booking);

  return (
    <EmailShell
      preview={`Your CozyFresh cleaning request for ${bookingDate} is in`}
      heading={`We got your request, ${firstName(booking.customer_name)}`}
      subheading="Thanks for choosing CozyFresh. Here is a summary of what you asked for."
    >
      <EmailBookingSummary
        groups={[groups.visit, groups.cleaning, groups.instructions]}
        price={price}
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

      <CustomerSignoff />
    </EmailShell>
  );
}
