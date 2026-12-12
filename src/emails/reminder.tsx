import { Button, Section } from "@react-email/components";
import { Booking } from "@/types/database";
import { summarizeBooking } from "@/lib/booking-summary";
import { SummaryGroup } from "./email-booking-summary";
import { CustomerSignoff, EmailShell, Tip, firstName } from "./email-shell";
import { blockButton } from "./email-styles";

interface ReminderEmailProps {
  booking: Booking;
  cancellationUrl: string;
}

export default function ReminderEmail({
  booking,
  cancellationUrl,
}: ReminderEmailProps) {
  const { visit } = summarizeBooking(booking);

  return (
    <EmailShell
      preview="Your CozyFresh cleaning is tomorrow"
      heading={`See you tomorrow, ${firstName(booking.customer_name)}`}
      subheading="A reminder about your cleaning."
    >
      <SummaryGroup
        group={{
          ...visit,
          rows: visit.rows.filter((row) => row.label !== "Repeat"),
        }}
      />

      <Tip>
        <strong>A few things that help</strong>
        <br />• Clear countertops and surfaces if you can.
        <br />• Put away anything valuable or fragile.
        <br />• Make sure we can get in.
        <br />• Tell us about anything you&apos;d like extra attention on.
      </Tip>

      <Section style={{ margin: "24px 0 0" }}>
        <Button href={cancellationUrl} style={blockButton}>
          Need to cancel or reschedule?
        </Button>
      </Section>

      <CustomerSignoff />
    </EmailShell>
  );
}
