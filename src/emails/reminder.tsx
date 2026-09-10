import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { COMPANY_PHONE_DISPLAY } from "@/lib/constants";

interface ReminderEmailProps {
  booking: Booking;
  cancellationUrl: string;
}

export default function ReminderEmail({
  booking,
  cancellationUrl,
}: ReminderEmailProps) {
  const bookingDate = new Date(booking.booking_date).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <Html>
      <Head />
      <Preview>Reminder: Your CozyFresh cleaning is tomorrow!</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>✨ CozyFresh</Heading>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>🔔 Reminder: Cleaning Tomorrow!</Heading>

            <Text style={paragraph}>
              Hi <strong>{booking.customer_name}</strong>,
            </Text>

            <Text style={paragraph}>
              Just a friendly reminder that your CozyFresh cleaning service is
              scheduled for <strong>tomorrow</strong>!
            </Text>

            {/* Booking Details Box */}
            <Section style={bookingBox}>
              <Text style={detailRow}>
                <strong>Date:</strong> {bookingDate}
              </Text>

              <Text style={detailRow}>
                <strong>Address:</strong> {booking.customer_address}
              </Text>
            </Section>

            {/* Preparation Tips */}
            <Section style={tipsBox}>
              <Heading style={h3}>📝 Quick Preparation Tips:</Heading>
              <Text style={bulletPoint}>
                • Clear countertops and surfaces for easier cleaning
              </Text>
              <Text style={bulletPoint}>
                • Secure any valuable or fragile items
              </Text>
              <Text style={bulletPoint}>
                • Ensure our team has access to the property
              </Text>
              <Text style={bulletPoint}>
                • Let us know if there are any specific areas of concern
              </Text>
            </Section>

            <Text style={paragraph}>
              We&apos;re looking forward to making your space sparkle! If you
              have any questions or special requests, please don&apos;t hesitate
              to text us at <strong>{COMPANY_PHONE_DISPLAY}</strong>.
            </Text>

            {/* Cancellation */}
            <Hr style={hr} />

            <Text style={cancelText}>
              Need to cancel?{" "}
              <Link href={cancellationUrl} style={link}>
                Click here
              </Link>
            </Text>

            <Text style={footer}>
              See you tomorrow! ✨
              <br />
              <strong>CozyFresh Cleaning Team</strong>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0",
  marginBottom: "64px",
};

const header = {
  padding: "32px 20px",
  backgroundColor: "#4ADE80",
  textAlign: "center" as const,
};

const content = {
  padding: "32px 20px",
};

const h1 = {
  color: "#0A0A0A",
  fontSize: "32px",
  fontWeight: "bold",
  margin: "0",
  padding: "0",
};

const h2 = {
  color: "#0A0A0A",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "0 0 16px",
};

const h3 = {
  color: "#0A0A0A",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const paragraph = {
  color: "#525252",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0 0 16px",
};

const bookingBox = {
  backgroundColor: "#FEF9C3",
  border: "2px solid #FACC15",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const tipsBox = {
  backgroundColor: "#F0FDF4",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const detailRow = {
  color: "#0A0A0A",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "8px 0",
};

const bulletPoint = {
  color: "#525252",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "6px 0",
  paddingLeft: "8px",
};

const cancelText = {
  color: "#737373",
  fontSize: "14px",
  textAlign: "center" as const,
  margin: "16px 0",
};

const link = {
  color: "#4ADE80",
  textDecoration: "underline",
};

const hr = {
  borderColor: "#e5e5e5",
  margin: "20px 0",
};

const footer = {
  color: "#737373",
  fontSize: "14px",
  lineHeight: "24px",
  textAlign: "center" as const,
  margin: "32px 0 0",
};
