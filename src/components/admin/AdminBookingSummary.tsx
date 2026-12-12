import type { PriceBreakdown, SummaryGroup } from "@/lib/booking-presentation";
import { cn } from "@/lib/utils";

const TITLE =
  "mb-0.5 mt-4 border-b-2 border-accent/50 pb-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-accent-foreground first:mt-0";

/** The booking's groups with one wording, the same as in the emails. */
export function AdminBookingSummary({
  groups,
  price,
}: {
  groups: SummaryGroup[];
  price: PriceBreakdown;
}) {
  return (
    <div>
      {groups.map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title}>
              <h4 className={TITLE}>{title}</h4>
              <dl>
                {rows.map(({ label, lines, emphasis }) => (
                  <div
                    key={label}
                    className="grid grid-cols-[88px_1fr] gap-2 border-b border-border py-1.5 last:border-b-0"
                  >
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd
                      className={cn(
                        "min-w-0 wrap-break-word text-foreground",
                        emphasis && "font-bold text-accent-foreground"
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
      )}
      <Price price={price} />
    </div>
  );
}

function Price({ price }: { price: PriceBreakdown }) {
  return (
    <section>
      <h4 className={TITLE}>
        Estimate{" "}
        <span className="text-xs font-semibold normal-case tracking-normal text-muted-foreground">
          · {price.time}
        </span>
      </h4>
      <dl
        className="mt-1.5 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${price.lines.length}, 1fr)` }}
      >
        {price.lines.map(({ label, value, total }) => (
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
                total && "text-accent-foreground"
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
