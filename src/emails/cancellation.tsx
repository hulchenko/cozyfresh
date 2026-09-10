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

interface CancellationEmailProps {
  booking: Booking;
}

export default function CancellationEmail({ booking }: CancellationEmailProps) {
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
      <Preview>Your CozyFresh booking has been cancelled</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>✨ CozyFresh</Heading>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>Booking Cancelled</Heading>

            <Text style={paragraph}>
              Hi <strong>{booking.customer_name}</strong>,
            </Text>

            <Text style={paragraph}>
              Your cleaning service booking has been successfully cancelled.
            </Text>

            {/* Cancelled Booking Details */}
            <Section style={bookingBox}>
              <Heading style={h3}>Cancelled Booking Details</Heading>

              <Text style={detailRow}>
                <strong>Date:</strong> {bookingDate}
              </Text>

              <Text style={detailRow}>
                <strong>Address:</strong> {booking.customer_address}
              </Text>
            </Section>

            <Text style={paragraph}>
              We&apos;re sorry we couldn&apos;t serve you this time. If you
              cancelled by mistake or would like to reschedule, we&apos;d love
              to hear from you!
            </Text>

            {/* Book Again */}
            <Section style={ctaSection}>
              <Link href="https://www.cozyfresh.ca/book-service" style={button}>
                Book Another Cleaning
              </Link>
            </Section>

            <Hr style={hr} />

            <Text style={paragraph}>
              Questions? Text us at <strong>{COMPANY_PHONE_DISPLAY}</strong> or reply to
              this email.
            </Text>

            <Text style={footer}>
              We hope to serve you again soon! ✨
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
  backgroundColor: "#737373",
  textAlign: "center" as const,
};

const content = {
  padding: "32px 20px",
};

const h1 = {
  color: "#ffffff",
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
  backgroundColor: "#FEF2F2",
  border: "2px solid #EF4444",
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

const ctaSection = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#4ADE80",
  borderRadius: "6px",
  color: "#0A0A0A",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 32px",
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
