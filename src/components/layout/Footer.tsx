import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  PhoneIcon,
  EmailIcon,
  InstagramIcon,
  FacebookIcon,
  GoogleIcon,
} from "@/components/icons";
import {
  COMPANY_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
  SOCIAL_LINKS,
} from "@/lib/constants";
import { Pill } from "@/components/ui/pill";
import { Text } from "@/components/ui/text";

const SOCIALS = [
  { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: SOCIAL_LINKS.facebook, Icon: FacebookIcon },
  { label: "Google Reviews", href: SOCIAL_LINKS.google, Icon: GoogleIcon },
];

const copyRightYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:justify-between lg:px-8 lg:py-4">
        <div className="hidden items-center gap-3 lg:flex">
          <BrandLogo className="w-8 h-8" />
          <div className="flex flex-col">
            <Text role="body" as="div" className="font-bold text-foreground">
              {COMPANY_NAME}
            </Text>
            <Text role="small">© {copyRightYear} All rights reserved.</Text>
          </div>
        </div>

        <Text
          role="small"
          as="div"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-5"
        >
          <div className="flex items-center gap-1.5 sm:gap-5">
            <div className="flex items-center gap-1.5 md:gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="rounded-full bg-muted p-2 text-muted-foreground transition-colors hover:bg-border hover:text-primary md:bg-transparent md:p-0 md:hover:bg-transparent"
                >
                  <Icon className="size-5 md:size-4" />
                </a>
              ))}
            </div>
            <Pill
              render={<a href={COMPANY_SMS_HREF} />}
              tone="link"
              size="icon"
              aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
            >
              <PhoneIcon className="size-5 sm:mr-1.5 sm:size-3.5" />
              <span className="hidden sm:inline">{COMPANY_PHONE_DISPLAY}</span>
            </Pill>
            <Pill
              render={<a href={`mailto:${COMPANY_EMAIL}`} />}
              tone="link"
              size="icon"
              aria-label={`Email ${COMPANY_EMAIL}`}
            >
              <EmailIcon className="size-5 sm:mr-1.5 sm:size-3.5" />
              <span className="hidden sm:inline">{COMPANY_EMAIL}</span>
            </Pill>
          </div>
          <div className="flex items-center gap-x-4 sm:gap-x-5">
            <Pill render={<Link href="/terms" />} tone="link" size="bare">
              Terms
            </Pill>
            <Pill render={<Link href="/privacy" />} tone="link" size="bare">
              Privacy
            </Pill>
            <Pill
              render={<Link href="/admin/dashboard" />}
              tone="link"
              size="bare"
            >
              Admin
            </Pill>
          </div>
        </Text>
      </div>
    </footer>
  );
}
