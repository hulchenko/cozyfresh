import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import { COMPANY_NAME, COMPANY_TIMEZONE, COMPANY_URL } from "@/lib/constants";

interface AdminContactNotificationProps {
  name: string;
  email: string;
  phone?: string;
  message: string;
  receivedAt?: Date;
}

export default function AdminContactNotification({
  name,
  email,
  phone,
  message,
  receivedAt = new Date(),
}: AdminContactNotificationProps) {
  const firstName = name.trim().split(/\s+/)[0] || name;
  const phoneDigits = phone?.replace(/[^\d+]/g, "");
  const receivedLabel = receivedAt.toLocaleString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: COMPANY_TIMEZONE,
  });
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(
    "Re: Your message to CozyFresh"
  )}`;

  return (
    <Html>
      <Head />
      <Preview>{message.slice(0, 120)}</Preview>
      <Body style={main}>
        <Container style={card}>
          <Row>
            <Column>
              <Text style={brand}>{COMPANY_NAME}</Text>
            </Column>
          </Row>

          <Heading style={{ fontSize: "24px", margin: "24px 0 4px" }}>
            New message from {name}
          </Heading>
          <Text
            style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 20px" }}
          >
            {receivedLabel}
          </Text>

          <Section
            style={{
              backgroundColor: "#faf8f3",
              borderLeft: `4px solid ${green}`,
              padding: "4px 20px",
              margin: "0 0 20px",
            }}
          >
            <Text style={quoteText}>{message}</Text>
          </Section>

          <Section>
            <Row style={row}>
              <Column style={label}>Name</Column>
              <Column style={value}>{name}</Column>
            </Row>
            <Row style={row}>
              <Column style={label}>Email</Column>
              <Column style={value}>
                <Link href={`mailto:${email}`} style={link}>
                  {email}
                </Link>
              </Column>
            </Row>
            <Row>
              <Column style={label}>Phone</Column>
              <Column style={value}>
                {phone ? (
                  <Link href={`tel:${phoneDigits}`} style={link}>
                    {phone}
                  </Link>
                ) : (
                  <span style={{ color: "#9ca3af" }}>Not provided</span>
                )}
              </Column>
            </Row>
          </Section>

          <Section style={{ margin: "24px 0" }}>
            <Button href={replyHref} style={primaryButton}>
              Reply to {firstName}
            </Button>
            {phone && (
              <>
                <Button href={`tel:${phoneDigits}`} style={button}>
                  Call
                </Button>
                <Button href={`sms:${phoneDigits}`} style={button}>
                  Text
                </Button>
              </>
            )}
          </Section>

          <Text style={tip}>
            <strong>Booking request?</strong> Send them to{" "}
            <Link href={`${COMPANY_URL}/book-service`} style={link}>
              cozyfresh.ca/book-service
            </Link>{" "}
            for an instant price and time slot.
          </Text>

          <Button
            href={`${COMPANY_URL}/admin/dashboard`}
            style={{ ...primaryButton, ...dashboardButton }}
          >
            Open Dashboard
          </Button>
        </Container>
      </Body>
    </Html>
  );
}

const green = "#1f7a3a";

const main = {
  backgroundColor: "#faf8f3",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
  padding: "24px 12px",
};

const card = {
  backgroundColor: "#ffffff",
  border: "1px solid #e8e4da",
  borderTop: `4px solid ${green}`,
  borderRadius: "16px",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "24px 32px 32px",
};

const brand = {
  color: "#14532d",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.2em",
  margin: "0",
};

const badge = {
  backgroundColor: "#e3f1e6",
  borderRadius: "999px",
  color: "#14532d",
  fontSize: "12px",
  fontWeight: "600",
  margin: "0",
  padding: "4px 12px",
};

const quoteText = {
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "12px 0",
  whiteSpace: "pre-wrap" as const,
};

const row = { borderBottom: "1px solid #eeeeee" };

const label = {
  color: "#6b7280",
  fontSize: "13px",
  padding: "12px 0",
  width: "80px",
};

const value = { fontSize: "15px", padding: "12px 0" };

const link = { color: green, fontWeight: "600", textDecoration: "none" };

const button = {
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  color: "#14532d",
  fontSize: "14px",
  fontWeight: "600",
  marginRight: "8px",
  padding: "12px 22px",
  textDecoration: "none",
};

const primaryButton = {
  ...button,
  backgroundColor: green,
  borderColor: green,
  color: "#ffffff",
};

const tip = {
  backgroundColor: "#eef5ee",
  borderRadius: "8px",
  fontSize: "13px",
  lineHeight: "1.5",
  margin: "0",
  padding: "12px 16px",
};

const dashboardButton = {
  boxSizing: "border-box" as const,
  display: "block",
  margin: "16px 0 0",
  textAlign: "center" as const,
  width: "100%",
};
