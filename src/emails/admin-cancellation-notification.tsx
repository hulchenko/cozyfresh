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
  Button,
} from '@react-email/components';
import * as React from 'react';
import { Booking } from '@/types/database';

interface AdminCancellationNotificationProps {
  booking: Booking;
}

export default function AdminCancellationNotification({ booking }: AdminCancellationNotificationProps) {
  const bookingDate = new Date(booking.booking_date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Html>
      <Head />
      <Preview>Booking cancelled - {booking.customer_name}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>⚠️ Booking Cancelled</Heading>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>A Booking Has Been Cancelled</Heading>
            
            <Text style={paragraph}>
              The following booking has been cancelled:
            </Text>

            {/* Cancelled Booking Details */}
            <Section style={bookingBox}>
              <Heading style={h3}>Cancelled Booking</Heading>
              
              <Text style={detailRow}>
                <strong>Customer:</strong> {booking.customer_name}
              </Text>
              
              <Text style={detailRow}>
                <strong>Email:</strong>{' '}
                <Link href={`mailto:${booking.customer_email}`} style={link}>
                  {booking.customer_email}
                </Link>
              </Text>
              
              <Text style={detailRow}>
                <strong>Phone:</strong>{' '}
                <Link href={`tel:${booking.customer_phone}`} style={link}>
                  {booking.customer_phone}
                </Link>
              </Text>
              
              <Text style={detailRow}>
                <strong>Scheduled Date:</strong> {bookingDate}
              </Text>
              
              <Text style={detailRow}>
                <strong>Address:</strong> {booking.customer_address}
              </Text>
              
              <Text style={detailRow}>
                <strong>Estimated Total:</strong> ${booking.estimated_subtotal} (excl. GST)
              </Text>
            </Section>

            {/* CTA to Dashboard */}
            <Section style={ctaSection}>
              <Button
                href="https://www.cozyfresh.ca/admin/dashboard"
                style={button}
              >
                View All Bookings
              </Button>
            </Section>

            <Hr style={hr} />

            <Text style={footer}>
              This is an automated notification from your CozyFresh booking system.
              <br />
              <Link href="https://www.cozyfresh.ca/admin/dashboard" style={link}>
                Manage Bookings
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0',
  marginBottom: '64px',
};

const header = {
  padding: '32px 20px',
  backgroundColor: '#EF4444',
  textAlign: 'center' as const,
};

const content = {
  padding: '32px 20px',
};

const h1 = {
  color: '#FFFFFF',
  fontSize: '32px',
  fontWeight: 'bold',
  margin: '0',
  padding: '0',
};

const h2 = {
  color: '#0A0A0A',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '0 0 16px',
};

const h3 = {
  color: '#0A0A0A',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0 0 12px',
};

const paragraph = {
  color: '#525252',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 16px',
};

const bookingBox = {
  backgroundColor: '#FEF2F2',
  border: '2px solid #EF4444',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
};

const detailRow = {
  color: '#0A0A0A',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '8px 0',
};

const ctaSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#EF4444',
  borderRadius: '6px',
  color: '#FFFFFF',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 32px',
};

const hr = {
  borderColor: '#e5e5e5',
  margin: '20px 0',
};

const link = {
  color: '#EF4444',
  textDecoration: 'underline',
};

const footer = {
  color: '#737373',
  fontSize: '14px',
  lineHeight: '24px',
  textAlign: 'center' as const,
  margin: '32px 0 0',
};

