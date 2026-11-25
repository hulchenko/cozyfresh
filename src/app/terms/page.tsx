import { Metadata } from "next";
import Link from "next/link";
import {
  COMPANY_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
} from "@/lib/constants";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { TYPOGRAPHY, SECTION } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Terms of service",
  description: `Terms and conditions for ${COMPANY_NAME} cleaning services in Calgary, Alberta.`,
};

export default function TermsPage() {
  return (
    <section className={SECTION.padding}>
      <div className={`${SECTION.container} max-w-4xl`}>
        {/* Header */}
        <div className="mb-12">
          <h1 className={TYPOGRAPHY.h2}>Terms of Service</h1>
          <p className="text-muted-foreground mt-4">
            Last updated: October 21, 2026
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-muted-foreground">
          {/* Introduction */}
          <div>
            <p className="leading-relaxed">
              By booking {COMPANY_NAME} cleaning services, you agree to these
              Terms of Service. Read them before you schedule your appointment.
            </p>
          </div>

          {/* 1. Service agreement */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              1. Service agreement
            </h2>
            <div className="space-y-4">
              <p>
                By booking {COMPANY_NAME} cleaning services through our website,
                phone, or email, you (&quot;Customer&quot;) enter into a service
                agreement with {COMPANY_NAME} (&quot;Company&quot;,
                &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
              </p>
              <p>
                The Company will provide residential cleaning services as
                described in your booking request. All services are performed by
                our professional cleaning team.
              </p>
            </div>
          </div>

          {/* 2. Pricing & Quotes */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              2. Pricing and adjustments
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">Standard rates:</strong> Our
                standard rate is {PRICING_DISPLAY.perCleaner} per hour per
                cleaner, with a 2-cleaner minimum, for a total of{" "}
                {PRICING_DISPLAY.totalHourly}/hour. A{" "}
                {PRICING_DISPLAY.minimumHours}-hour minimum applies to all
                services, making the minimum charge{" "}
                {PRICING_DISPLAY.minimumCharge}.
              </p>
              <p>
                <strong className="text-foreground">Quote accuracy:</strong>{" "}
                Quotes provided remotely (via phone, email, or website) are
                estimates based on the information you provide. Final pricing
                depends on:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Actual property size and layout</li>
                <li>Number of rooms, bathrooms, and levels</li>
                <li>Property condition and cleaning requirements</li>
                <li>Type of service requested (regular or deep clean)</li>
                <li>Any additional services or special requests</li>
              </ul>
              <p>
                <strong className="text-foreground">
                  On-site adjustments:
                </strong>{" "}
                If the property size, condition, or scope of work differs
                substantially from what was described at booking, we reserve the
                right to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide a revised quote before starting work</li>
                <li>
                  Reschedule the service if additional time/resources are needed
                </li>
                <li>
                  Adjust billing based on actual time spent (billed in 15-minute
                  increments after the {PRICING_DISPLAY.minimumHours}-hour
                  minimum)
                </li>
              </ul>
              <p>
                You will always be informed of any pricing changes before work
                begins. You have the right to decline the adjusted quote without
                penalty.
              </p>
            </div>
          </div>

          {/* 3. Travel fees */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              3. Travel fees
            </h2>
            <div className="space-y-4">
              <p>Travel fees depend on your location:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong className="text-foreground">
                    Within Calgary city limits:
                  </strong>{" "}
                  No travel fee
                </li>
                <li>
                  <strong className="text-foreground">
                    Airdrie, Chestermere, Cochrane, Okotoks or Strathmore:
                  </strong>{" "}
                  {PRICING_DISPLAY.travelFee} flat rate
                </li>
              </ul>
              <p>
                Travel fees are in addition to standard service rates and will
                be confirmed at booking.
              </p>
            </div>
          </div>

          {/* 4. Payment terms */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              4. Payment terms
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">Payment due:</strong>{" "}
                Payment is due immediately upon completion of service.
              </p>
              <p>
                <strong className="text-foreground">Accepted methods:</strong>{" "}
                We accept e-transfer (Interac), credit card, and cash. Payment
                is collected in person after the service is completed.
              </p>
              <p>
                <strong className="text-foreground">
                  No deposit required:
                </strong>{" "}
                We do not require deposits or advance payment.
              </p>
              <p>
                <strong className="text-foreground">Late payment:</strong> If
                payment is not received at the time of service completion, a
                late payment fee of $25 per week may be applied. Outstanding
                balances over 30 days may be sent to collections.
              </p>
              <p>
                <strong className="text-foreground">Disputed charges:</strong>{" "}
                If you dispute any charges, please contact us within 24 hours of
                service completion so we can resolve the issue promptly.
              </p>
            </div>
          </div>

          {/* 5. Booking and scheduling */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              5. Booking and scheduling
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">Hours of operation:</strong>{" "}
                We accept bookings Monday through Saturday, 9:00 AM to 5:00 PM.
                We are closed on Sundays.
              </p>
              <p>
                <strong className="text-foreground">Advance booking:</strong> We
                recommend booking at least 3 to 7 days in advance for the best
                availability. Same-day service may be available based on
                schedule.
              </p>
              <p>
                <strong className="text-foreground">
                  One booking per day:
                </strong>{" "}
                We take one booking per day to keep quality high.
              </p>
            </div>
          </div>

          {/* 6. Cancellations and rescheduling */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              6. Cancellations and rescheduling
            </h2>
            <div className="space-y-4">
              <p>
                We understand that plans change. If you need to cancel or
                reschedule, please contact us as soon as possible. We appreciate
                at least 24 hours&apos; notice when possible.
              </p>
              <p>
                <strong className="text-foreground">
                  Cancellation by customer:
                </strong>{" "}
                No cancellation fee if you provide at least 24 hours&apos;
                notice. Cancellations with less than 24 hours&apos; notice may
                be subject to a cancellation fee equal to the{" "}
                {PRICING_DISPLAY.minimumHours}-hour minimum (
                {PRICING_DISPLAY.minimumCharge}).
              </p>
              <p>
                <strong className="text-foreground">
                  Cancellation by company:
                </strong>{" "}
                In rare cases, we may need to cancel or reschedule due to
                illness, emergency, or weather. We will provide as much notice
                as possible and work with you to find an alternative date.
              </p>
            </div>
          </div>

          {/* 7. Access and safety */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              7. Access and safety
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">Property access:</strong>{" "}
                You must provide safe and legal access to your property at the
                scheduled time. This includes providing keys, access codes, or
                being present to let our team in.
              </p>
              <p>
                <strong className="text-foreground">
                  You do not need to be home:
                </strong>{" "}
                Many customers provide access and go about their day. We just
                need a way to reach you if questions arise.
              </p>
              <p>
                <strong className="text-foreground">Pets:</strong> Please secure
                pets in a safe area away from the cleaning team. We love
                animals, but for safety and efficiency, pets should not be in
                areas being cleaned.
              </p>
              <p>
                <strong className="text-foreground">Hazards:</strong> You must
                disclose any known hazards, including mold, asbestos,
                biohazards, pest infestations, or structural issues. We reserve
                the right to decline or stop work if unsafe conditions are
                discovered.
              </p>
              <p>
                <strong className="text-foreground">Valuables:</strong> We
                recommend securing jewelry, cash, important documents, and other
                valuables before our arrival. While we are bonded and insured,
                we are not responsible for items left unsecured.
              </p>
              <p>
                <strong className="text-foreground">Important:</strong> We do
                not provide cleaning services in spaces containing human or
                animal feces, dead animals, or signs of infestation. See Section
                10 (Scope of Service) for complete biohazard exclusion policy.
              </p>
            </div>
          </div>

          {/* 8. Cleaning supplies */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              8. Cleaning supplies
            </h2>
            <div className="space-y-4">
              <p>
                We bring all necessary cleaning supplies and equipment. Our team
                uses professional-grade products.
              </p>
              <p>
                <strong className="text-foreground">Special requests:</strong>{" "}
                We can accommodate eco-conscious or allergy-sensitive
                preferences on request. Tell us when you book.
              </p>
            </div>
          </div>

          {/* 9. Scope of service */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              9. Scope of service
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">
                  What&apos;s included:
                </strong>{" "}
                Our cleaning services cover standard residential cleaning as
                described in your booking. This typically includes dusting,
                vacuuming, mopping, bathroom cleaning, kitchen cleaning, and
                general tidying.
              </p>
              <p>
                <strong className="text-foreground">
                  What&apos;s not included (unless requested):
                </strong>
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Basement cleaning</li>
                <li>
                  Deep appliance cleaning (interior of oven, fridge, dishwasher,
                  microwave)
                </li>
                <li>Interior window cleaning</li>
                <li>Inside kitchen cabinets or drawers</li>
                <li>Ceiling fan cleaning</li>
                <li>Blinds or curtain cleaning</li>
                <li>Wall washing</li>
                <li>Balcony or patio cleaning</li>
                <li>Garbage disposal cleaning</li>
                <li>Laundry room deep cleaning</li>
                <li>Laundry services (washing, drying, folding)</li>
                <li>Organization or decluttering services</li>
              </ul>
              <p>
                Additional services can be requested and will be quoted
                separately.
              </p>

              <p className="mt-6">
                <strong className="text-foreground">
                  Biohazard and hazardous conditions exclusion:
                </strong>{" "}
                Our company does not provide cleaning services in spaces that
                contain:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Human or animal feces</li>
                <li>Dead animals or rodents</li>
                <li>
                  Signs of infestation (mouse droppings, blood, or other
                  biological fluids)
                </li>
              </ul>
              <p>
                If such materials are discovered during cleaning, our cleaners
                have the right to stop work immediately and refuse to continue
                the service. In this case, the minimum call-out fee will still
                be charged to the client.
              </p>
              <p>
                This policy is in place to protect the health and safety of our
                staff, prevent the spread of infections, and comply with
                Alberta&apos;s sanitation and safety regulations. Cleaning of
                this type falls under Hazard Cleaning / Biohazard Remediation
                and is only provided by specialized, licensed companies. We can
                provide referrals to qualified biohazard remediation services if
                needed.
              </p>
            </div>
          </div>

          {/* 10. Liability and insurance */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              10. Liability and insurance
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-foreground">Insurance coverage:</strong>{" "}
                {COMPANY_NAME} carries general liability insurance.
              </p>
              <p>
                <strong className="text-foreground">Damage claims:</strong> In
                the unlikely event that damage occurs during our service, please
                notify us within 24 hours. We will investigate the claim and
                work with our insurance provider to resolve it promptly.
              </p>
              <p>
                <strong className="text-foreground">Limitations:</strong> We are
                not liable for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Pre-existing damage or wear and tear</li>
                <li>
                  Damage resulting from improper manufacturer instructions or
                  product defects
                </li>
                <li>Loss or theft of unsecured valuables</li>
                <li>Damage caused by pets or third parties</li>
                <li>
                  Issues arising from failure to disclose hazards or property
                  conditions
                </li>
              </ul>
            </div>
          </div>

          {/* 11. Satisfaction guarantee */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              11. Satisfaction guarantee
            </h2>
            <div className="space-y-4">
              <p>If you are not happy with our service:</p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Contact us within 24 hours of service completion</li>
                <li>
                  We&apos;ll return to address any concerns at no additional
                  charge
                </li>
                <li>We&apos;ll work with you until you&apos;re satisfied</li>
              </ol>
            </div>
          </div>

          {/* 12. Dispute resolution */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              12. Dispute resolution
            </h2>
            <div className="space-y-4">
              <p>
                If a dispute arises, we encourage open communication and will
                make every effort to resolve issues amicably and in good faith.
              </p>
              <p>
                <strong className="text-foreground">Reporting window:</strong>{" "}
                Claims must be reported within 24 hours of service completion.
              </p>
              <p>
                <strong className="text-foreground">Legal jurisdiction:</strong>{" "}
                These Terms are governed by the laws of Alberta, Canada. Any
                disputes that cannot be resolved through negotiation may be
                brought before the Provincial Court of Alberta (Small Claims
                Division) or the Court of King&apos;s Bench of Alberta, as
                appropriate.
              </p>
            </div>
          </div>

          {/* 13. Privacy and data protection */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              13. Privacy and data protection
            </h2>
            <div className="space-y-4">
              <p>
                We respect your privacy and handle your personal information in
                accordance with Canada&apos;s Personal Information Protection
                and Electronic Documents Act (PIPEDA).
              </p>
              <p>
                We collect only the information necessary to provide our
                services (name, contact information, property address, payment
                details). We do not sell or share your information with third
                parties except as required to deliver our services or comply
                with legal obligations.
              </p>
            </div>
          </div>

          {/* 14. Changes to these terms */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              14. Changes to these terms
            </h2>
            <div className="space-y-4">
              <p>
                We may update these Terms of Service from time to time. Changes
                will be posted on this page with an updated &quot;Last
                Updated&quot; date. Your continued use of our services after
                changes are posted constitutes acceptance of the updated Terms.
              </p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mt-12 p-6 bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Questions about our terms?
            </h2>
            <p className="mb-4">
              If you have any questions about these Terms of Service, please
              contact us:
            </p>
            <ul className="space-y-2">
              <li>
                <strong className="text-foreground">Email:</strong>{" "}
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  className="text-primary hover:underline"
                >
                  {COMPANY_EMAIL}
                </a>
              </li>
              <li>
                <strong className="text-foreground">Phone:</strong>{" "}
                <a
                  href={COMPANY_SMS_HREF}
                  className="text-primary hover:underline"
                >
                  {COMPANY_PHONE_DISPLAY}
                </a>
              </li>
            </ul>
          </div>

          {/* Back to Home */}
          <div className="text-center pt-8">
            <Link
              href="/"
              className="inline-block px-8 py-3 bg-primary text-primary-foreground font-medium rounded-full hover:bg-primary/90 transition-colors"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
