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
import { emailColors } from "@/lib/tokens";
import * as React from "react";
import {
  COMPANY_NAME,
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
  COMPANY_URL,
} from "@/lib/constants";
import { dialable } from "@/lib/phone";
import {
  green,
  emailCss,
  main,
  card,
  brand,
  title,
  subtitle,
  calloutLine,
  rowLine,
  label,
  cell,
  total,
  link,
  button,
  primaryButton,
  block,
  fullWidth,
  tip,
  tipWarn,
  tipText,
  safetyNotice,
  signoff,
} from "./email-styles";

interface EmailShellProps {
  preview: string;
  heading: string;
  subheading?: string;
  accent?: string;
  children: React.ReactNode;
}

export function EmailShell({
  preview,
  heading,
  subheading,
  accent = green,
  children,
}: EmailShellProps) {
  return (
    <Html>
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
        <style>{emailCss}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={{ ...card, borderTop: `4px solid ${accent}` }}>
          <Text style={brand}>{COMPANY_NAME}</Text>
          <Heading
            style={{ ...title, marginBottom: subheading ? "4px" : "20px" }}
          >
            {heading}
          </Heading>
          {subheading && <Text style={subtitle}>{subheading}</Text>}
          {children}
        </Container>
      </Body>
    </Html>
  );
}

/** Label/value rows with a hairline between them. */
export function DetailRows({
  rows,
  strongLast = false,
}: {
  rows: [string, React.ReactNode][];
  strongLast?: boolean;
}) {
  return (
    <Section>
      {rows.map(([name, value], i) => {
        const last = i === rows.length - 1;
        return (
          <Row key={name} style={last ? undefined : rowLine}>
            <Column style={{ ...label, ...(last && strongLast ? total : {}) }}>
              {name}
            </Column>
            <Column style={{ ...cell, ...(last && strongLast ? total : {}) }}>
              {value}
            </Column>
          </Row>
        );
      })}
    </Section>
  );
}

/** The one thing the reader should see first, such as the date and address. */
export function Callout({
  accent = green,
  children,
}: {
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <Section
      style={{
        backgroundColor: emailColors.background,
        borderLeft: `4px solid ${accent}`,
        padding: "4px 16px",
        margin: "0 0 20px",
      }}
    >
      {children}
    </Section>
  );
}

export function CalloutLine({
  strong = false,
  children,
}: {
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Text style={{ ...calloutLine, fontWeight: strong ? "700" : "400" }}>
      {children}
    </Text>
  );
}

export function Tip({
  warn = false,
  children,
}: {
  warn?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Section style={warn ? tipWarn : tip}>
      <Text style={tipText}>{children}</Text>
    </Section>
  );
}

export const firstName = (name: string): string =>
  name.trim().split(/\s+/)[0] || name;

/** Reply to or call the customer. */
export function AdminActions({
  name,
  email,
  phone,
  replySubject,
  accent = green,
}: {
  name: string;
  email: string;
  phone?: string;
  replySubject: string;
  accent?: string;
}) {
  const number = phone ? dialable(phone) : "";
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(replySubject)}`;

  return (
    <Section style={{ margin: "24px 0" }}>
      <Button href={replyHref} style={{ ...primaryButton(accent), ...block }}>
        Reply to {firstName(name)}
      </Button>
      {number && (
        <Button
          href={`tel:${number}`}
          style={{ ...button, ...block, marginTop: "8px" }}
        >
          Call
        </Button>
        // No Text button: Gmail strips sms links
      )}
    </Section>
  );
}

/** Closing block shared by every email sent to a customer. */
export function CustomerSignoff() {
  return (
    <>
      <Text style={signoff}>
        Questions? Text us at <PhoneLink /> or reply to this email.
        <br />
        Talk soon,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
      <Text style={safetyNotice}>
        To keep our team and our equipment safe, we cannot clean homes with
        pests, human or animal waste, mold, or biohazards. Thank you for your
        help.
      </Text>
    </>
  );
}

/** The business number; tapping it opens a text message, as on the website. */
export function PhoneLink() {
  return (
    <Link href={COMPANY_SMS_HREF} target="_self" style={link}>
      {COMPANY_PHONE_DISPLAY}
    </Link>
  );
}

export function DashboardButton({ accent = green }: { accent?: string }) {
  return (
    <Button
      href={`${COMPANY_URL}/admin/dashboard`}
      style={{ ...primaryButton(accent), ...fullWidth }}
    >
      Open Dashboard
    </Button>
  );
}
