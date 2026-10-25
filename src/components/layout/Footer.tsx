import Link from "next/link";
import { cacheLife } from "next/cache";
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

// Below `sm` the phone/email links collapse to icon-only circles matching the socials.
const ICON_PILL_CLASS =
  "rounded-full bg-muted p-2 sm:bg-transparent sm:p-0 hover:bg-border sm:hover:bg-transparent";

const LINK_CLASS =
  "flex items-center text-muted-foreground hover:text-primary transition-colors";

async function CopyrightYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:justify-between lg:px-8 lg:py-4">
        <div className="hidden items-center gap-3 lg:flex">
          <BrandLogo className="w-8 h-8" />
          <div className="flex flex-col">
            <div className="font-headline text-base font-bold text-foreground">
              {COMPANY_NAME}
            </div>
            <p className={TYPOGRAPHY.bodyTiny}>
              © <CopyrightYear /> All rights reserved.
            </p>
          </div>
        </div>

        <div
          className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-5 ${TYPOGRAPHY.bodyTiny}`}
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
            <a
              href={COMPANY_SMS_HREF}
              aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
              className={`${LINK_CLASS} ${ICON_PILL_CLASS}`}
            >
              <PhoneIcon className="size-5 sm:mr-1.5 sm:size-3.5" />
              <span className="hidden sm:inline">{COMPANY_PHONE_DISPLAY}</span>
            </a>
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              aria-label={`Email ${COMPANY_EMAIL}`}
              className={`${LINK_CLASS} ${ICON_PILL_CLASS}`}
            >
              <EmailIcon className="size-5 sm:mr-1.5 sm:size-3.5" />
              <span className="hidden sm:inline">{COMPANY_EMAIL}</span>
            </a>
          </div>
          <div className="flex items-center gap-x-4 sm:gap-x-5">
            <Link href="/terms" className={LINK_CLASS}>
              Terms
            </Link>
            <Link href="/privacy" className={LINK_CLASS}>
              Privacy
            </Link>
            <Link
              href="/messenger-test"
              aria-label="Messenger test"
              className={`${LINK_CLASS} px-3 py-2`}
            >
              ·
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
