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
import { TYPOGRAPHY } from "@/lib/styles";

const SOCIALS = [
  { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: SOCIAL_LINKS.facebook, Icon: FacebookIcon },
  { label: "Google Reviews", href: SOCIAL_LINKS.google, Icon: GoogleIcon },
];

const LINK_CLASS =
  "flex items-center text-muted-foreground hover:text-primary transition-colors";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-8 h-8" />
          <div className="flex flex-col">
            <div className="font-headline text-base font-bold text-foreground">
              {COMPANY_NAME}
            </div>
            <p className={TYPOGRAPHY.bodyTiny}>
              © {new Date().getFullYear()} All rights reserved.
            </p>
          </div>
        </div>

        <div
          className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${TYPOGRAPHY.bodyTiny}`}
        >
          <div className="flex items-center gap-2 md:gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="rounded-full bg-muted p-2.5 text-muted-foreground transition-colors hover:bg-border hover:text-primary md:bg-transparent md:p-0 md:hover:bg-transparent"
              >
                <Icon className="size-5 md:size-4" />
              </a>
            ))}
          </div>
          <a
            href={COMPANY_SMS_HREF}
            aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
            className={LINK_CLASS}
          >
            <PhoneIcon className="w-3.5 h-3.5 mr-1.5" />
            {COMPANY_PHONE_DISPLAY}
          </a>
          <a href={`mailto:${COMPANY_EMAIL}`} className={LINK_CLASS}>
            <EmailIcon className="w-3.5 h-3.5 mr-1.5" />
            {COMPANY_EMAIL}
          </a>
          <Link href="/terms" className={LINK_CLASS}>
            Terms
          </Link>
          <Link href="/privacy" className={LINK_CLASS}>
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
