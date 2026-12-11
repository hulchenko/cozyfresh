import type { BookingSummary } from "@/lib/booking-summary";
import { cn } from "@/lib/utils";

type GroupName = "visit" | "cleaning" | "instructions" | "estimate";

const TITLE =
  "mb-0.5 mt-4 border-b-2 border-accent/50 pb-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-primary-dark first:mt-0";

/** The booking's groups with one wording, the same as in the emails. */
export function BookingSummaryView({
  summary,
  groups,
}: {
  summary: BookingSummary;
  groups: GroupName[];
}) {
  return (
    <div>
      {groups.map((name) =>
        name === "estimate" ? (
          <Estimate key={name} estimate={summary.estimate} />
        ) : (
          summary[name].rows.length > 0 && (
            <section key={name}>
              <h4 className={TITLE}>{summary[name].title}</h4>
              <dl>
                {summary[name].rows.map(({ label, lines, emphasis }) => (
                  <div
                    key={label}
                    className="grid grid-cols-[88px_1fr] gap-2 border-b border-border py-1.5 last:border-b-0"
                  >
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd
                      className={cn(
                        "min-w-0 wrap-break-word text-foreground",
                        emphasis && "font-bold text-primary-dark"
                      )}
                    >
                      {lines.map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )
        )
      )}
    </div>
  );
}

function Estimate({ estimate }: { estimate: BookingSummary["estimate"] }) {
  return (
    <section>
      <h4 className={TITLE}>
        Estimate{" "}
        <span className="text-xs font-semibold normal-case tracking-normal text-muted-foreground">
          · {estimate.time}
        </span>
      </h4>
      <dl
        className="mt-1.5 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${estimate.cells.length}, 1fr)` }}
      >
        {estimate.cells.map(({ label, value, total }) => (
          <div
            key={label}
            className={cn(
              "rounded-lg px-2 py-1.5",
              total ? "bg-accent/40" : "bg-card"
            )}
          >
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                "text-sm font-bold text-foreground",
                total && "text-primary-dark"
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
