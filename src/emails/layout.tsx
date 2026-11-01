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
import * as React from "react";
import { Booking } from "@/types/database";
import {
  fridgeLabel,
  getServiceTypeLabel,
  mainFloorValue,
  notesWithoutVisitLine,
  regularVisitValue,
} from "@/lib/booking-utils";
import {
  COMPANY_NAME,
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
  COMPANY_URL,
} from "@/lib/constants";
import { dialable } from "@/lib/phone";
import { formatHomeSize } from "@/lib/pricing-config";

export const green = "#1f7a3a";
export const red = "#b3261e";
// Near-black, not #000. Dark-mode mail turns pure black light, which
// disappears on the white card. Inline colors still override this.
const ink = "#1f2937";
const emailCss = `
  :root { color-scheme: light only; supported-color-schemes: light; }
  body h1, body p, body td, body div { color: ${ink}; }
`;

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

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text style={sectionLabel}>{children}</Text>;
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
        backgroundColor: "#faf8f3",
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

/** Everything the customer asked for, grouped, as label/value rows. */
export function ServiceList({
  booking,
  withType = false,
  withVisit = true,
}: {
  booking: Booking;
  withType?: boolean;
  /** Repeat-visit preference as an instruction line; off where it is shown elsewhere. */
  withVisit?: boolean;
}) {
  const f = booking.furniture_cleaning;
  const mainFloor = mainFloorValue(booking.main_floor);
  const property = [
    withType ? getServiceTypeLabel(booking.service_type) : null,
    `${booking.bedrooms} bedrooms`,
    `${booking.bathrooms} bathrooms`,
    mainFloor ? `Main floor: ${mainFloor}` : null,
    `${booking.windows} windows`,
    formatHomeSize(booking.square_footage),
    booking.pet_hair_level !== "none"
      ? `Pet hair (${booking.pet_hair_level})`
      : null,
  ];
  const addOns = [
    booking.has_basement ? "Basement" : null,
    booking.has_laundry_room ? "Laundry room" : null,
    booking.staircases > 0 ? `Staircases: ${booking.staircases}` : null,
    booking.blinds_windows > 0
      ? `Blinds/curtains: ${booking.blinds_windows} windows`
      : null,
    booking.bedsheet_changes > 0
      ? `Bed sheet changes: ${booking.bedsheet_changes}`
      : null,
  ];
  const deep = [
    fridgeLabel(booking.fridge),
    booking.clean_oven ? "Inside oven" : null,
  ];
  const upholstery = [
    f && f.oneSeater > 0 ? `1-seater: ${f.oneSeater}` : null,
    f && f.twoSeater > 0 ? `2-seater: ${f.twoSeater}` : null,
    f && f.threeSeater > 0 ? `3-seater: ${f.threeSeater}` : null,
    f && f.chair > 0 ? `Chair: ${f.chair}` : null,
  ];
  const notes = notesWithoutVisitLine(
    booking.additional_notes,
    booking.frequency
  );
  const visitValue = withVisit ? regularVisitValue(booking.frequency) : null;
  const instructions: React.ReactNode[] = [
    booking.parking_instructions
      ? instruction("Parking", booking.parking_instructions)
      : null,
    booking.access_details
      ? instruction("Access", booking.access_details)
      : null,
    notes ? instruction("Notes", notes) : null,
    visitValue
      ? instruction("Would like regular visits", <strong>{visitValue}</strong>)
      : null,
  ].filter((line) => line != null);

  const groups: [string, (string | null)[]][] = [
    ["Property", property],
    ["Add-ons", addOns],
    ["Deep cleaning", deep],
    ["Upholstery", upholstery],
  ];
  const rows: [string, React.ReactNode][] = groups
    .map(([name, items]): [string, string] => [
      name,
      items.filter(Boolean).join(" · "),
    ])
    .filter(([, value]) => value !== "");

  if (instructions.length > 0) {
    rows.push([
      "Instructions",
      <span key="instructions" style={{ lineHeight: "1.6" }}>
        {instructions.map((line, i) => (
          <span key={i}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </span>,
    ]);
  }

  return <DetailRows rows={rows} />;
}

/** An instruction label, underlined so it doesn't blend into the value. */
function instruction(title: string, value: React.ReactNode) {
  return (
    <>
      <span style={{ textDecoration: "underline" }}>{title}</span>: {value}
    </>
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

const main = {
  backgroundColor: "#faf8f3",
  color: ink,
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
  padding: "16px 8px",
};

const card = {
  backgroundColor: "#ffffff",
  border: "1px solid #e8e4da",
  borderRadius: "16px",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "24px 20px 28px",
};

const brand = {
  color: "#14532d",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.2em",
  margin: "0",
};

const title = { fontSize: "24px", margin: "24px 0 4px" };

const subtitle = { color: "#6b7280", fontSize: "14px", margin: "0 0 20px" };

const calloutLine = { fontSize: "16px", lineHeight: "1.6", margin: "6px 0" };

const rowLine = { borderBottom: "1px solid #eeeeee" };

const label = {
  color: "#6b7280",
  fontSize: "13px",
  padding: "12px 12px 12px 0",
  verticalAlign: "top" as const,
  width: "112px",
};

const cell = { fontSize: "15px", padding: "12px 0" };

const total = { color: "#14532d", fontWeight: "700" };

const sectionLabel = {
  color: "#14532d",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.12em",
  margin: "24px 0 0",
  textTransform: "uppercase" as const,
};

export const link = { color: green, fontWeight: "600", textDecoration: "none" };

export const button = {
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  color: "#14532d",
  fontSize: "14px",
  fontWeight: "600",
  marginRight: "8px",
  padding: "12px 22px",
  textDecoration: "none",
};

export const primaryButton = (accent = green) => ({
  ...button,
  backgroundColor: accent,
  borderColor: accent,
  color: "#ffffff",
});

const block = {
  boxSizing: "border-box" as const,
  display: "block",
  marginRight: "0",
  textAlign: "center" as const,
  width: "100%",
};

const fullWidth = {
  boxSizing: "border-box" as const,
  display: "block",
  margin: "16px 0 0",
  textAlign: "center" as const,
  width: "100%",
};

const tip = {
  backgroundColor: "#eef5ee",
  borderRadius: "8px",
  margin: "0 0 4px",
  padding: "12px 16px",
};

const tipWarn = { ...tip, backgroundColor: "#fdf0ee", margin: "0 0 20px" };

const tipText = { fontSize: "13px", lineHeight: "1.5", margin: "0" };

export const note = { color: "#6b7280", fontSize: "12px", margin: "8px 0 0" };

export const body = { fontSize: "15px", lineHeight: "1.6", margin: "0 0 14px" };

export const signoff = {
  color: "#6b7280",
  fontSize: "13px",
  lineHeight: "1.6",
  margin: "24px 0 0",
};
