import { Column, Row, Section, Text } from "@react-email/components";
import { emailColors } from "@/lib/tokens";
import * as React from "react";
import type {
  PriceBreakdown,
  SummaryGroup as Group,
} from "@/lib/booking-presentation";

export function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <Section>
      {rows.map(([name, value], i) => (
        <Row key={name} style={i < rows.length - 1 ? rowLine : undefined}>
          <Column style={label}>{name}</Column>
          <Column style={cell}>{value}</Column>
        </Row>
      ))}
    </Section>
  );
}

export function EmailGroupTitle({ children }: { children: React.ReactNode }) {
  return <Text style={groupTitle}>{children}</Text>;
}

export function SummaryGroup({ group }: { group: Group }) {
  if (group.rows.length === 0) return null;
  return (
    <>
      <EmailGroupTitle>{group.title}</EmailGroupTitle>
      <Rows
        rows={group.rows.map(({ label: name, lines, emphasis }) => {
          const text = lines.flatMap((line, i) => [
            ...(i > 0 ? [<br key={`br-${i}`} />] : []),
            line,
          ]);
          return [name, emphasis ? <strong>{text}</strong> : text];
        })}
      />
    </>
  );
}

/** Before GST, travel fee and GST as rows, then the total. */
function PriceRows({ price }: { price: PriceBreakdown }) {
  return (
    <>
      <Text style={groupTitle}>
        Estimate
        <span style={estimateTime}> · {price.time}</span>
      </Text>
      <Section style={{ margin: "6px 0 0" }}>
        {price.lines.map((cellData) => (
          <Row
            key={cellData.label}
            style={cellData.total ? totalRow : undefined}
          >
            <Column style={cellData.total ? totalLabel : estimateLabel}>
              {cellData.label}
            </Column>
            <Column style={cellData.total ? totalValue : estimateValue}>
              {cellData.value}
            </Column>
          </Row>
        ))}
      </Section>
    </>
  );
}

export function EmailBookingSummary({
  groups,
  price,
}: {
  groups: Group[];
  price: PriceBreakdown;
}) {
  return (
    <>
      {groups.map((group) => (
        <SummaryGroup key={group.title} group={group} />
      ))}
      <PriceRows price={price} />
    </>
  );
}

const groupTitle = {
  borderBottom: `2px solid ${emailColors.tint}`,
  color: emailColors.accentForeground,
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.12em",
  margin: "20px 0 0",
  padding: "0 0 4px",
  textTransform: "uppercase" as const,
};

const estimateTime = {
  color: emailColors.mutedForeground,
  fontSize: "12px",
  fontWeight: "600",
  letterSpacing: "0",
  textTransform: "none" as const,
};

const rowLine = { borderBottom: `1px solid ${emailColors.border}` };

const label = {
  color: emailColors.mutedForeground,
  fontSize: "13px",
  padding: "8px 8px 8px 0",
  verticalAlign: "top" as const,
  width: "92px",
};

const cell = { fontSize: "14px", lineHeight: "1.4", padding: "8px 0" };

const estimateLabel = {
  color: emailColors.mutedForeground,
  fontSize: "14px",
  padding: "6px 0",
};

const estimateValue = {
  fontSize: "14px",
  fontWeight: "600",
  padding: "6px 0",
  textAlign: "right" as const,
};

const totalRow = { borderTop: `1px solid ${emailColors.border}` };

const totalLabel = {
  ...estimateLabel,
  color: emailColors.accentForeground,
  fontWeight: "700",
  padding: "10px 0 6px",
};

const totalValue = {
  ...estimateValue,
  color: emailColors.accentForeground,
  fontSize: "18px",
  fontWeight: "700",
  padding: "10px 0 6px",
};
