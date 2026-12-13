import { CheckIcon, UnderlineDecoration } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/business-calendar";
import { describeBooking } from "@/lib/booking-presentation";
import { getBookingByToken } from "@/lib/booking-lifecycle";
import { COMPANY_SMS_HREF } from "@/lib/constants";
import { HIGHLIGHT } from "@/lib/styles";
import { Container } from "@/components/ui/container";
import { Text } from "@/components/ui/text";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CircleSlash } from "lucide-react";
import { StatusCard } from "@/components/ui/status-card";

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
          <Button render={<Link href="/book-service" />}>Book again</Button>
        }
      >
        Nothing more to do. Want to rebook?
      </StatusCard>
    );
  }

  const firstName = booking.customer_name.trim().split(/\s+/)[0];
  const canCancel = booking.status === "active";

  const { visit, price } = describeBooking(booking);
  const summary = [
    { label: "Date", value: formatDate(visit.date, "full") },
    { label: "Start time", value: visit.startTime },
    { label: "Address", value: visit.address },
    ...(visit.repeat ? [{ label: "Repeat", value: visit.repeat }] : []),
    { label: "Estimate", value: `${price.lines[0].value} + GST` },
    ...(booking.billable_hours > 0
      ? [{ label: "Time", value: price.time }]
      : []),
    ...(booking.confirmation_sent_at
      ? [{ label: "Confirmation sent to", value: booking.customer_email }]
      : []),
  ];

  return (
    <section className="relative bg-linear-to-b from-background via-card to-background min-h-screen pt-28 pb-16">
      <Container className="max-w-2xl text-center">
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
            <CheckIcon className="w-8 h-8 text-primary" />
          </div>
        </div>

        <Text role="heading" as="h1">
          Request{" "}
          <span className={HIGHLIGHT.wrapper}>
            received
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </Text>

        <Text role="body" className="mb-8">
          {firstName ? `Thanks, ${firstName}. ` : "Thanks! "}
          We&apos;ll confirm your time within 24 hours.
        </Text>

        <div className="bg-card border border-border rounded-2xl p-5 mb-8 text-left">
          <dl className="divide-y divide-border">
            {summary.map(({ label, value }) => (
              <Text
                role="small"
                as="div"
                key={label}
                className="flex justify-between gap-4 py-2.5 text-inherit"
              >
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 wrap-break-word font-semibold text-foreground text-right">
                  {value}
                </dd>
              </Text>
            ))}
          </dl>
          <Text role="small" className="mt-3">
            Price and time are estimates and may change based on actual
            conditions.
          </Text>
          {!booking.confirmation_sent_at && (
            <Text role="small" className="mt-2">
              We&apos;ll be in touch shortly by phone or text.
            </Text>
          )}
        </div>

        <div className="space-y-4">
          <Button size="lg" render={<Link href="/" />}>
            Back to home
          </Button>

          <Text role="small">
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
          </Text>
        </div>

        <Text role="small" className="mt-8">
          See you soon,
          <br />
          Natalia &amp; Olena
        </Text>
      </Container>
    </section>
  );
}
