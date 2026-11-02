import { Column, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import type {
  BookingSummary,
  SummaryGroup as Group,
} from "@/lib/booking-summary";

type GroupName = "visit" | "cleaning" | "instructions" | "estimate";

/** Label and value rows: one style for every group of every email. */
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

export function GroupTitle({ children }: { children: React.ReactNode }) {
  return <Text style={groupTitle}>{children}</Text>;
}

/** A group's rows under its title; nothing when it has no rows. */
export function SummaryGroup({ group }: { group: Group }) {
  if (group.rows.length === 0) return null;
  return (
    <>
      <GroupTitle>{group.title}</GroupTitle>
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

/** Before GST, travel fee, GST and total in one row of cells. */
function EstimateStrip({ estimate }: { estimate: BookingSummary["estimate"] }) {
  const { cells } = estimate;
  return (
    <>
      <Text style={groupTitle}>
        Estimate
        <span style={estimateTime}> · {estimate.time}</span>
      </Text>
      <Section style={{ margin: "6px 0 0" }}>
        <Row>
          {cells.map((cellData, i) => (
            <Column
              key={cellData.label}
              style={{
                paddingRight: i < cells.length - 1 ? "6px" : "0",
                verticalAlign: "top",
                width: `${100 / cells.length}%`,
              }}
            >
              <div style={cellData.total ? totalCell : stripCell}>
                <span style={stripLabel}>{cellData.label}</span>
                <br />
                <span style={cellData.total ? totalValue : stripValue}>
                  {cellData.value}
                </span>
              </div>
            </Column>
          ))}
        </Row>
      </Section>
    </>
  );
}

/** The booking's groups, in the order given. */
export function BookingSummaryView({
  summary,
  groups,
}: {
  summary: BookingSummary;
  groups: GroupName[];
}) {
  return (
    <>
      {groups.map((name) =>
        name === "estimate" ? (
          <EstimateStrip key={name} estimate={summary.estimate} />
        ) : (
          <SummaryGroup key={name} group={summary[name]} />
        )
      )}
    </>
  );
}

const groupTitle = {
  borderBottom: "2px solid #e8f3ea",
  color: "#14532d",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.12em",
  margin: "20px 0 0",
  padding: "0 0 4px",
  textTransform: "uppercase" as const,
};

const estimateTime = {
  color: "#6b7280",
  fontSize: "12px",
  fontWeight: "600",
  letterSpacing: "0",
  textTransform: "none" as const,
};

const rowLine = { borderBottom: "1px solid #f0eee8" };

const label = {
  color: "#6b7280",
  fontSize: "13px",
  padding: "8px 8px 8px 0",
  verticalAlign: "top" as const,
  width: "92px",
};

const cell = { fontSize: "14px", lineHeight: "1.4", padding: "8px 0" };

const stripCell = {
  backgroundColor: "#faf8f3",
  borderRadius: "8px",
  padding: "6px 8px",
};

const totalCell = { ...stripCell, backgroundColor: "#e8f3ea" };

const stripLabel = { color: "#6b7280", fontSize: "11px" };

const stripValue = { fontSize: "14px", fontWeight: "700" };

const totalValue = { color: "#14532d", fontSize: "15px", fontWeight: "700" };
