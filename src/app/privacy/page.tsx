import { Metadata } from "next";
import Link from "next/link";
import {
  COMPANY_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE_DISPLAY,
} from "@/lib/constants";
import { TYPOGRAPHY, SECTION } from "@/lib/styles";

export const metadata: Metadata = {
  title: `Privacy Policy - ${COMPANY_NAME}`,
  description: `Privacy policy and data protection information for ${COMPANY_NAME} cleaning services in Calgary, Alberta.`,
};

export default function PrivacyPage() {
  return (
    <section className={SECTION.padding}>
      <div className={`${SECTION.container} max-w-4xl`}>
        {/* Header */}
        <div className="mb-12">
          <h1 className={TYPOGRAPHY.h2}>Privacy Policy</h1>
          <p className="text-light-muted mt-4">
            Last Updated:{" "}
            {new Date().toLocaleDateString("en-CA", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-light-muted">
          {/* Introduction */}
          <div>
            <p className="leading-relaxed">
              At {COMPANY_NAME}, we are committed to protecting your privacy and
              handling your personal information responsibly. This Privacy
              Policy explains how we collect, use, disclose, and safeguard your
              information when you use our website and services.
            </p>
            <p className="leading-relaxed mt-4">
              This policy complies with Canada&apos;s Personal Information
              Protection and Electronic Documents Act (PIPEDA) and
              Alberta&apos;s privacy legislation.
            </p>
          </div>

          {/* 1. Information We Collect */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              1. Information We Collect
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-light-text">
                  Personal Information You Provide:
                </strong>{" "}
                When you book our services or contact us, we collect:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Name</li>
                <li>Email address</li>
                <li>Phone number</li>
                <li>
                  Property address (where cleaning services will be provided)
                </li>
                <li>Service preferences and special requests</li>
                <li>
                  Payment information (processed securely, not stored by us)
                </li>
              </ul>
              <p>
                <strong className="text-light-text">
                  Automatically Collected Information:
                </strong>{" "}
                When you visit our website, we automatically collect:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Browser type and version</li>
                <li>Device information (type, operating system)</li>
                <li>IP address and general location (city/region)</li>
                <li>Pages visited and time spent on our website</li>
                <li>Referring website or source</li>
              </ul>
              <p>
                <strong className="text-light-text">
                  Cookies and Tracking:
                </strong>{" "}
                We use Vercel Web Analytics to understand how visitors use our
                website. This service collects anonymous usage data to help us
                improve our website performance and user experience. Vercel
                Analytics is privacy-friendly and does not use cookies or track
                personal information.
              </p>
            </div>
          </div>

          {/* 2. How We Use Your Information */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              2. How We Use Your Information
            </h2>
            <div className="space-y-4">
              <p>We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong className="text-light-text">Provide Services:</strong>{" "}
                  Schedule, perform, and manage your cleaning appointments
                </li>
                <li>
                  <strong className="text-light-text">Communication:</strong>{" "}
                  Send booking confirmations, reminders, updates, and respond to
                  inquiries
                </li>
                <li>
                  <strong className="text-light-text">
                    Payment Processing:
                  </strong>{" "}
                  Process payments for services rendered (via secure third-party
                  processors)
                </li>
                <li>
                  <strong className="text-light-text">
                    Service Improvement:
                  </strong>{" "}
                  Analyze usage patterns to improve our website and services
                </li>
                <li>
                  <strong className="text-light-text">Legal Compliance:</strong>{" "}
                  Comply with applicable laws and regulations
                </li>
                <li>
                  <strong className="text-light-text">
                    Marketing (with consent):
                  </strong>{" "}
                  Send promotional offers and updates (you can opt out at any
                  time)
                </li>
              </ul>
            </div>
          </div>

          {/* 3. How We Share Your Information */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              3. How We Share Your Information
            </h2>
            <div className="space-y-4">
              <p>
                We do not sell, trade, or rent your personal information to
                third parties. We may share your information only in the
                following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong className="text-light-text">
                    Service Providers:
                  </strong>{" "}
                  We use trusted third-party services to help operate our
                  business:
                  <ul className="list-disc list-inside space-y-1 ml-8 mt-2">
                    <li>
                      <strong>Resend</strong> - Email delivery service for
                      confirmations and communications
                    </li>
                    <li>
                      <strong>Vercel</strong> - Website hosting and analytics
                    </li>
                    <li>
                      <strong>Payment processors</strong> - Secure payment
                      handling (e-transfer, credit card processing)
                    </li>
                  </ul>
                </li>
                <li>
                  <strong className="text-light-text">
                    Legal Requirements:
                  </strong>{" "}
                  If required by law, court order, or government regulation
                </li>
                <li>
                  <strong className="text-light-text">
                    Business Transfers:
                  </strong>{" "}
                  In the event of a merger, acquisition, or sale of assets, your
                  information may be transferred (you will be notified)
                </li>
                <li>
                  <strong className="text-light-text">
                    Protection of Rights:
                  </strong>{" "}
                  To protect our rights, property, safety, or that of our
                  customers and staff
                </li>
              </ul>
              <p className="mt-4">
                All third-party service providers are carefully selected and
                required to maintain the confidentiality and security of your
                information.
              </p>
            </div>
          </div>

          {/* 4. How We Protect Your Information */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              4. How We Protect Your Information
            </h2>
            <div className="space-y-4">
              <p>
                We implement appropriate technical and organizational security
                measures to protect your personal information:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong className="text-light-text">Encryption:</strong> All
                  data transmitted between your browser and our website is
                  encrypted using SSL/TLS
                </li>
                <li>
                  <strong className="text-light-text">Secure Storage:</strong>{" "}
                  Personal information is stored on secure servers with
                  restricted access
                </li>
                <li>
                  <strong className="text-light-text">Access Control:</strong>{" "}
                  Only authorized personnel have access to personal information
                </li>
                <li>
                  <strong className="text-light-text">Regular Updates:</strong>{" "}
                  We regularly update our security practices and systems
                </li>
                <li>
                  <strong className="text-light-text">
                    No Credit Card Storage:
                  </strong>{" "}
                  We do not store credit card information on our servers
                </li>
              </ul>
              <p className="mt-4">
                While we strive to protect your personal information, no method
                of transmission over the Internet or electronic storage is 100%
                secure. We cannot guarantee absolute security but use
                industry-standard practices to protect your data.
              </p>
            </div>
          </div>

          {/* 5. Data Retention */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              5. Data Retention
            </h2>
            <div className="space-y-4">
              <p>
                We retain your personal information for as long as necessary to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide you with our services</li>
                <li>
                  Comply with legal, tax, and accounting obligations (typically
                  7 years for business records in Canada)
                </li>
                <li>Resolve disputes and enforce our agreements</li>
                <li>Maintain business records and customer history</li>
              </ul>
              <p className="mt-4">
                When personal information is no longer needed, we securely
                delete or anonymize it.
              </p>
            </div>
          </div>

          {/* 6. Your Privacy Rights */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              6. Your Privacy Rights (Under PIPEDA)
            </h2>
            <div className="space-y-4">
              <p>Under Canadian privacy law, you have the right to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong className="text-light-text">Access:</strong> Request a
                  copy of the personal information we hold about you
                </li>
                <li>
                  <strong className="text-light-text">Correction:</strong>{" "}
                  Request corrections to inaccurate or incomplete information
                </li>
                <li>
                  <strong className="text-light-text">Deletion:</strong> Request
                  deletion of your personal information (subject to legal
                  retention requirements)
                </li>
                <li>
                  <strong className="text-light-text">Withdraw Consent:</strong>{" "}
                  Withdraw consent for marketing communications at any time
                </li>
                <li>
                  <strong className="text-light-text">Complaint:</strong> File a
                  complaint with the Office of the Privacy Commissioner of
                  Canada if you believe your privacy rights have been violated
                </li>
              </ul>
              <p className="mt-4">
                <strong className="text-light-text">
                  To exercise your rights, contact us:
                </strong>
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Email:{" "}
                  <a
                    href={`mailto:${COMPANY_EMAIL}`}
                    className="text-neon-mint-400 hover:underline"
                  >
                    {COMPANY_EMAIL}
                  </a>
                </li>
                <li>
                  Phone:{" "}
                  <a
                    href={`tel:${COMPANY_PHONE_DISPLAY.replace(/[^0-9]/g, "")}`}
                    className="text-neon-mint-400 hover:underline"
                  >
                    {COMPANY_PHONE_DISPLAY}
                  </a>
                </li>
              </ul>
              <p className="mt-4">
                We will respond to your request within 30 days as required by
                PIPEDA.
              </p>
            </div>
          </div>

          {/* 7. Children's Privacy */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              7. Children&apos;s Privacy
            </h2>
            <div className="space-y-4">
              <p>
                Our services are not directed to individuals under the age of
                18. We do not knowingly collect personal information from
                children. If you are a parent or guardian and believe your child
                has provided us with personal information, please contact us
                immediately, and we will delete such information.
              </p>
            </div>
          </div>

          {/* 8. Third-Party Links */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              8. Third-Party Links
            </h2>
            <div className="space-y-4">
              <p>
                Our website may contain links to third-party websites (e.g.,
                social media, review platforms). We are not responsible for the
                privacy practices of these websites. We encourage you to review
                their privacy policies before providing any personal
                information.
              </p>
            </div>
          </div>

          {/* 9. Marketing Communications */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              9. Marketing Communications
            </h2>
            <div className="space-y-4">
              <p>
                With your consent, we may send you promotional emails about
                special offers and updates about our services.
              </p>
              <p>
                <strong className="text-light-text">
                  You can opt out at any time
                </strong>{" "}
                by:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Clicking the &quot;unsubscribe&quot; link in any promotional
                  email
                </li>
                <li>Contacting us directly at {COMPANY_EMAIL}</li>
              </ul>
              <p className="mt-4">
                Note: Even if you opt out of marketing emails, we will still
                send you transactional emails related to your bookings
                (confirmations, reminders, receipts).
              </p>
            </div>
          </div>

          {/* 10. Analytics and Cookies */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              10. Analytics and Tracking
            </h2>
            <div className="space-y-4">
              <p>
                <strong className="text-light-text">
                  Vercel Web Analytics:
                </strong>{" "}
                We use Vercel Web Analytics to understand how visitors interact
                with our website. This is a privacy-friendly analytics service
                that:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Does not use cookies</li>
                <li>Does not track personal information</li>
                <li>Does not track you across other websites</li>
                <li>Collects only anonymous, aggregated usage data</li>
              </ul>
              <p>
                <strong className="text-light-text">Essential Cookies:</strong>{" "}
                Our website may use essential cookies required for booking
                functionality. These cookies are necessary for the website to
                function properly.
              </p>
            </div>
          </div>

          {/* 11. Changes to This Privacy Policy */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              11. Changes to This Privacy Policy
            </h2>
            <div className="space-y-4">
              <p>
                We may update this Privacy Policy from time to time to reflect
                changes in our practices or for legal, operational, or
                regulatory reasons. Changes will be posted on this page with an
                updated &quot;Last Updated&quot; date.
              </p>
              <p>
                We encourage you to review this Privacy Policy periodically.
                Your continued use of our services after changes are posted
                constitutes acceptance of the updated Privacy Policy.
              </p>
            </div>
          </div>

          {/* 12. Contact Us */}
          <div>
            <h2 className="text-2xl font-semibold text-light-text mb-4">
              12. Contact Us About Privacy
            </h2>
            <div className="space-y-4">
              <p>
                If you have questions, concerns, or requests regarding this
                Privacy Policy or how we handle your personal information,
                please contact us:
              </p>
              <div className="p-6 bg-gradient-to-br from-neon-mint-400/5 to-neon-mint-400Light/5 border border-neon-mint-400/20 rounded-2xl">
                <p className="font-semibold text-light-text mb-3">
                  {COMPANY_NAME} - Privacy Officer
                </p>
                <ul className="space-y-2">
                  <li>
                    <strong className="text-light-text">Email:</strong>{" "}
                    <a
                      href={`mailto:${COMPANY_EMAIL}`}
                      className="text-neon-mint-400 hover:underline"
                    >
                      {COMPANY_EMAIL}
                    </a>
                  </li>
                  <li>
                    <strong className="text-light-text">Phone:</strong>{" "}
                    <a
                      href={`tel:${COMPANY_PHONE_DISPLAY.replace(/[^0-9]/g, "")}`}
                      className="text-neon-mint-400 hover:underline"
                    >
                      {COMPANY_PHONE_DISPLAY}
                    </a>
                  </li>
                </ul>
                <p className="mt-4 text-sm">
                  We will respond to your privacy inquiries within 30 days.
                </p>
              </div>
              <p className="mt-4 text-sm">
                <strong className="text-light-text">
                  Office of the Privacy Commissioner of Canada:
                </strong>
                <br />
                If you are not satisfied with our response to your privacy
                concern, you may file a complaint with:
                <br />
                <a
                  href="https://www.priv.gc.ca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neon-mint-400 hover:underline"
                >
                  www.priv.gc.ca
                </a>{" "}
                | 1-800-282-1376
              </p>
            </div>
          </div>

          {/* Back to Home */}
          <div className="text-center pt-8">
            <Link
              href="/"
              className="inline-block px-8 py-3 bg-neon-mint-400 text-dark-bg font-medium rounded-full hover:bg-fresh-yellow transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
