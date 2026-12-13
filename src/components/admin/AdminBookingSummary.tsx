import type { PriceBreakdown, SummaryGroup } from "@/lib/booking-presentation";
import { cn } from "@/lib/utils";
import { Text, textRoles } from "@/components/ui/text";

const TITLE =
  "mb-0.5 mt-4 border-b-2 border-accent/50 pb-1 font-bold uppercase tracking-widest text-accent-foreground first:mt-0";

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
              <Text role="badge" as="h4" className={TITLE}>
                {title}
              </Text>
              <dl>
                {rows.map(({ label, lines, emphasis }) => (
                  <div
                    key={label}
                    className="flex gap-2 border-b border-border py-1.5 last:border-b-0"
                  >
                    <Text role="small" as="dt" className="w-22 shrink-0">
                      {label}
                    </Text>
                    <dd
                      className={cn(
                        "min-w-0 flex-1 wrap-break-word text-foreground",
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
      <Text role="badge" as="h4" className={TITLE}>
        Estimate{" "}
        <Text
          role="badge"
          className="font-semibold normal-case tracking-normal text-muted-foreground"
        >
          · {price.time}
        </Text>
      </Text>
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
            <Text role="small" as="dt">
              {label}
            </Text>
            <dd
              className={cn(
                textRoles.small.classes,
                "font-bold text-foreground",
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
