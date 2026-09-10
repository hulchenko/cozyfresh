import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { COMPANY_PHONE, COMPANY_PHONE_DISPLAY } from "@/lib/constants";

interface ContactConfirmationEmailProps {
  name: string;
}

export default function ContactConfirmationEmail({
  name,
}: ContactConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        We&apos;ve received your message and will get back to you soon!
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={h1}>✨ CozyFresh</Heading>
          </Section>

          <Section style={content}>
            <Heading style={h2}>Hi {name},</Heading>

            <Text style={paragraph}>
              Thank you for reaching out to us! We&apos;ve received your message
              and wanted to let you know that we&apos;re here and ready to help.
            </Text>

            <Text style={paragraph}>
              Our team typically responds within 24 hours, and we&apos;ll get
              back to you as soon as possible. We appreciate your patience and
              look forward to connecting with you soon.
            </Text>

            <Text style={paragraph}>
              If you have any urgent questions or need immediate assistance,
              feel free to give us a call at{" "}
              <Link href={`tel:${COMPANY_PHONE}`} style={link}>
                {COMPANY_PHONE_DISPLAY}
              </Link>
              .
            </Text>

            <Hr style={hr} />

            <Text style={footer}>
              Warm regards,
              <br />
              <strong>CozyFresh Cleaning Team</strong>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#0a0a0a",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#1a1a1a",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
};

const header = {
  padding: "32px 24px",
  backgroundColor: "#0a0a0a",
};

const h1 = {
  color: "#4ade80",
  fontSize: "32px",
  fontWeight: "bold",
  textAlign: "center" as const,
  margin: "0",
};

const content = {
  padding: "0 48px",
};

const h2 = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "1.3",
  margin: "0 0 24px",
};

const paragraph = {
  color: "#e5e5e5",
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const link = {
  color: "#4ade80",
  textDecoration: "underline",
};

const hr = {
  borderColor: "#333333",
  margin: "32px 0",
};

const footer = {
  color: "#a3a3a3",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: "0",
};
