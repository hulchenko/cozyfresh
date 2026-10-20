import { Link, Text } from "@react-email/components";
import {
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
  COMPANY_URL,
} from "@/lib/constants";
import { EmailShell, Tip, body, firstName, link, signoff } from "./layout";

interface ContactConfirmationEmailProps {
  name: string;
}

export default function ContactConfirmationEmail({
  name,
}: ContactConfirmationEmailProps) {
  return (
    <EmailShell
      preview="We got your message and will get back to you soon."
      heading={`Thanks for reaching out, ${firstName(name)}`}
      subheading="We got your message."
    >
      <Text style={body}>
        Natalia or Olena will get back to you, usually within 24 hours.
      </Text>
      <Text style={{ ...body, margin: "0 0 20px" }}>
        In a hurry? Text us at{" "}
        <Link href={COMPANY_SMS_HREF} style={link}>
          {COMPANY_PHONE_DISPLAY}
        </Link>{" "}
        and we&apos;ll reply as soon as we can.
      </Text>

      <Tip>
        <strong>Ready to book?</strong> You can pick a day and see an instant
        price at{" "}
        <Link href={`${COMPANY_URL}/book-service`} style={link}>
          cozyfresh.ca/book-service
        </Link>
        .
      </Tip>

      <Text style={signoff}>
        Warmly,
        <br />
        <strong>Natalia &amp; Olena</strong>
      </Text>
    </EmailShell>
  );
}
