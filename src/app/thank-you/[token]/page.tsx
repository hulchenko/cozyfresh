import { CheckIcon, UnderlineDecoration } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  FREQUENCY_LABELS,
  formatDateString,
  formatStartHour,
} from "@/lib/booking-utils";
import { getBookingByToken } from "@/lib/booking-service";
import { COMPANY_SMS_HREF } from "@/lib/constants";
import { HIGHLIGHT, TYPOGRAPHY } from "@/lib/styles";
import { formatDuration } from "@/lib/estimate-view";
import { formatCents, storedEstimate } from "@/lib/pricing-calculator";
import { CleaningFrequency } from "@/types/booking";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CircleSlash } from "lucide-react";
import { StatusCard } from "@/components/booking/StatusCard";

export default async function ThankYouPage({
  params,
}: PageProps<"/thank-you/[token]">) {
  await connection();
  const { token } = await params;
  const booking = await getBookingByToken(token);
  if (!booking) notFound();

  if (booking.status === "cancelled") {
    return (
      <StatusCard
        icon={<CircleSlash className="w-12 h-12 text-muted-foreground" />}
        title="This booking was cancelled"
        actions={
          <Button asChild>
            <Link href="/book-service">Book again</Link>
          </Button>
        }
      >
        Nothing more to do. Want to rebook?
      </StatusCard>
    );
  }

  const firstName = booking.customer_name.trim().split(/\s+/)[0];
  const frequency =
    booking.frequency !== CleaningFrequency.ONE_TIME
      ? FREQUENCY_LABELS[booking.frequency as CleaningFrequency]
      : "";
  const canCancel = booking.status === "active";

  const summary = [
    { label: "Date", value: formatDateString(booking.booking_date) },
    {
      label: "Start time",
      value: formatStartHour(booking.start_hour),
    },
    { label: "Address", value: booking.customer_address },
    ...(frequency ? [{ label: "Repeat", value: frequency }] : []),
    {
      label: "Estimate",
      value: `${formatCents(storedEstimate(booking).subtotalCents)} + GST`,
    },
    ...(booking.billable_hours > 0
      ? [
          {
            label: "Time",
            value: `About ${formatDuration(Math.round(booking.billable_hours * 60))}`,
          },
        ]
      : []),
    ...(booking.confirmation_sent_at
      ? [{ label: "Confirmation sent to", value: booking.customer_email }]
      : []),
  ];

  return (
    <section className="relative bg-gradient-to-b from-background via-card to-background min-h-screen pt-28 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
            <CheckIcon className="w-8 h-8 text-primary" />
          </div>
        </div>

        <h1 className={TYPOGRAPHY.h2}>
          Request{" "}
          <span className={HIGHLIGHT.wrapper}>
            received
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </h1>

        <p className="text-base text-muted-foreground mb-8">
          {firstName ? `Thanks, ${firstName}. ` : "Thanks! "}
          We&apos;ll confirm your time within 24 hours.
        </p>

        <div className="bg-card border border-border rounded-2xl p-5 mb-8 text-left">
          <dl className="divide-y divide-border">
            {summary.map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between gap-4 py-2.5 text-[15px]"
              >
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words font-semibold text-foreground text-right">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            Price and time are estimates and may change based on actual
            conditions.
          </p>
          {!booking.confirmation_sent_at && (
            <p className="mt-2 text-xs text-muted-foreground">
              We&apos;ll be in touch shortly by phone or text.
            </p>
          )}
        </div>

        <div className="mb-8 text-left">
          <h2 className="text-base font-semibold text-foreground mb-4">
            What happens next
          </h2>
          <ol className="space-y-3 text-[15px] text-muted-foreground">
            <li className="flex gap-3">
              <span className="flex-none w-6 h-6 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                <strong className="text-foreground">
                  We review your request
                </strong>{" "}
                and call or text to confirm the exact time
                {frequency &&
                  `, and to talk through your schedule for regular visits (${frequency.toLowerCase()})`}
                .
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-none w-6 h-6 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                <strong className="text-foreground">
                  You get a reminder email
                </strong>{" "}
                24 hours before your visit.
              </span>
            </li>
          </ol>
        </div>

        <div className="space-y-4">
          <Button size="lg" className="text-lg px-8" asChild>
            <Link href="/">Back to Home</Link>
          </Button>

          <p className="text-[15px] text-muted-foreground">
            Questions?{" "}
            <Link href="/faq" className="text-primary font-semibold">
              View FAQ
            </Link>{" "}
            ·{" "}
            <a href={COMPANY_SMS_HREF} className="text-primary font-semibold">
              Text us
            </a>
            {canCancel && (
              <>
                <br />
                Need to change plans?{" "}
                <Link
                  href={`/cancel/${token}`}
                  className="underline underline-offset-4"
                >
                  Cancel booking
                </Link>
              </>
            )}
          </p>
        </div>

        <p className="mt-8 text-[15px] text-muted-foreground">
          See you soon,
          <br />
          Natalia &amp; Olena
        </p>
      </div>
    </section>
  );
}
