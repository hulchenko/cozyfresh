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
} from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
import { formatHomeSize } from "@/lib/pricing-config";

interface AdminBookingNotificationProps {
  booking: Booking;
}

export default function AdminBookingNotification({
  booking,
}: AdminBookingNotificationProps) {
  const invoiceId = booking?.square_invoice_id || "";

  const bookingDate = new Date(booking.booking_date).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const serviceTypeNames: Record<string, string> = {
    regular: "Regular Clean / AirBnb",
    "deep-clean": "Deep Clean / Move Out",
  };

  return (
    <Html>
      <Head />
      <Preview>
        New booking from {booking.customer_name} - Invoice ID: {invoiceId}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={h1}>🔔 New Booking Alert</Heading>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>New Cleaning Service Booked!</Heading>

            <Text style={paragraph}>
              A new booking has been created. Here are the details:
            </Text>

            {/* Booking Details */}
            <Section style={bookingBox}>
              <Heading style={h3}>Booking Information</Heading>

              <Text style={detailRow}>
                <strong>Customer:</strong> {booking.customer_name}
              </Text>

              <Text style={detailRow}>
                <strong>Email:</strong>&nbsp;
                <Link href={`mailto:${booking.customer_email}`} style={link}>
                  {booking.customer_email}
                </Link>
              </Text>

              <Text style={detailRow}>
                <strong>Phone:</strong>&nbsp;
                <Link href={`tel:${booking.customer_phone}`} style={link}>
                  {booking.customer_phone}
                </Link>
              </Text>

              <Text style={detailRow}>
                <strong>Date:</strong> {bookingDate}
              </Text>

              <Text style={detailRow}>
                <strong>Address:</strong> {booking.customer_address}
              </Text>

              <Text style={detailRow}>
                <strong>Estimated Total:</strong> ${booking.estimated_subtotal}{" "}
                (excl. GST)
              </Text>
            </Section>

            {/* Complete Service Details */}
            <Section style={serviceBox}>
              <Heading style={h3}>📋 Complete Service List</Heading>

              {/* Property Details */}
              <Text style={serviceCategory}>Property Layout:</Text>
              <Text style={serviceItem}>
                • Type:{" "}
                {serviceTypeNames[booking.service_type] || booking.service_type}
              </Text>
              <Text style={serviceItem}>• {booking.bedrooms} Bedrooms</Text>
              <Text style={serviceItem}>• {booking.bathrooms} Bathrooms</Text>
              <Text style={serviceItem}>• {booking.kitchens} Kitchens</Text>
              <Text style={serviceItem}>• {booking.windows} Windows</Text>
              <Text style={serviceItem}>• {formatHomeSize(booking.square_footage)}</Text>
              {booking.pet_hair_level !== "none" && (
                <Text style={serviceItem}>
                  • Pet Hair ({booking.pet_hair_level})
                </Text>
              )}

              {/* Add-Ons */}
              {(booking.has_basement ||
                booking.has_ceiling_fans ||
                booking.has_laundry_room ||
                booking.staircases > 0 ||
                booking.blinds_windows > 0 ||
                booking.bedsheet_changes > 0) && (
                <>
                  <Text style={serviceCategory}>Add-Ons:</Text>
                  {booking.has_basement && (
                    <Text style={serviceItem}>• Basement</Text>
                  )}
                  {booking.has_ceiling_fans && (
                    <Text style={serviceItem}>• Ceiling Fans</Text>
                  )}
                  {booking.has_laundry_room && (
                    <Text style={serviceItem}>• Laundry Room</Text>
                  )}
                  {booking.staircases > 0 && (
                    <Text style={serviceItem}>
                      • Staircases: {booking.staircases}
                    </Text>
                  )}
                  {booking.blinds_windows > 0 && (
                    <Text style={serviceItem}>
                      • Blinds/Curtains: {booking.blinds_windows} windows
                    </Text>
                  )}
                  {booking.bedsheet_changes > 0 && (
                    <Text style={serviceItem}>
                      • Bed Sheet Changes: {booking.bedsheet_changes}
                    </Text>
                  )}
                </>
              )}

              {/* Deep Cleaning */}
              {(booking.clean_fridge || booking.clean_oven) && (
                <>
                  <Text style={serviceCategory}>Deep Cleaning:</Text>
                  {booking.clean_fridge && (
                    <Text style={serviceItem}>• Inside Fridge</Text>
                  )}
                  {booking.clean_oven && (
                    <Text style={serviceItem}>• Inside Oven</Text>
                  )}
                </>
              )}

              {/* Furniture Cleaning */}
              {booking.furniture_cleaning &&
                (booking.furniture_cleaning.oneSeater > 0 ||
                  booking.furniture_cleaning.twoSeater > 0 ||
                  booking.furniture_cleaning.threeSeater > 0 ||
                  booking.furniture_cleaning.chair > 0) && (
                  <>
                    <Text style={serviceCategory}>Upholstery Cleaning:</Text>
                    {booking.furniture_cleaning.oneSeater > 0 && (
                      <Text style={serviceItem}>
                        • 1-Seater: {booking.furniture_cleaning.oneSeater}
                      </Text>
                    )}
                    {booking.furniture_cleaning.twoSeater > 0 && (
                      <Text style={serviceItem}>
                        • 2-Seater: {booking.furniture_cleaning.twoSeater}
                      </Text>
                    )}
                    {booking.furniture_cleaning.threeSeater > 0 && (
                      <Text style={serviceItem}>
                        • 3-Seater: {booking.furniture_cleaning.threeSeater}
                      </Text>
                    )}
                    {booking.furniture_cleaning.chair > 0 && (
                      <Text style={serviceItem}>
                        • Chair: {booking.furniture_cleaning.chair}
                      </Text>
                    )}
                  </>
                )}

              {/* Special Instructions */}
              {(booking.parking_instructions ||
                booking.access_details ||
                booking.additional_notes) && (
                <>
                  <Text style={serviceCategory}>Special Instructions:</Text>
                  {booking.parking_instructions && (
                    <Text style={serviceItem}>
                      • Parking: {booking.parking_instructions}
                    </Text>
                  )}
                  {booking.access_details && (
                    <Text style={serviceItem}>
                      • Access: {booking.access_details}
                    </Text>
                  )}
                  {booking.additional_notes && (
                    <Text style={serviceItem}>
                      • Notes: {booking.additional_notes}
                    </Text>
                  )}
                </>
              )}

              {/* Pricing */}
              <Text style={serviceCategory}>Pricing:</Text>
              <Text style={serviceItem}>
                • Estimated Time: {formatEstimatedTime(booking.billable_hours)}
              </Text>
              <Text style={serviceItem}>
                • Subtotal: ${booking.estimated_subtotal} (excl. GST)
              </Text>
            </Section>

            {/* CTA to Dashboard */}
            <Section style={ctaSection}>
              <Button
                href="https://www.cozyfresh.ca/admin/dashboard"
                style={button}
              >
                View in Admin Dashboard
              </Button>
            </Section>

            <Hr style={hr} />

            <Text style={footer}>
              This is an automated notification from your CozyFresh booking
              system.
              <br />
              <Link
                href="https://www.cozyfresh.ca/admin/dashboard"
                style={link}
              >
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
  backgroundColor: "#F0FDF4",
  border: "2px solid #4ADE80",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const serviceBox = {
  backgroundColor: "#F9FAFB",
  border: "1px solid #E5E7EB",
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

const link = {
  color: "#4ADE80",
  textDecoration: "underline",
};

const footer = {
  color: "#737373",
  fontSize: "14px",
  lineHeight: "24px",
  textAlign: "center" as const,
  margin: "32px 0 0",
};

const serviceCategory = {
  color: "#0A0A0A",
  fontSize: "15px",
  fontWeight: "600",
  margin: "16px 0 8px",
};

const serviceItem = {
  color: "#525252",
  fontSize: "14px",
  lineHeight: "20px",
  margin: "4px 0",
  paddingLeft: "8px",
};
