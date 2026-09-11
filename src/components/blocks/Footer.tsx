import Image from "next/image";
import Link from "next/link";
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
import { SocialIconLink } from "@/components/ui/social-icon-link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
        {/* Mobile Layout: Two rows */}
        <div className="md:hidden">
          <div className="mb-3 flex items-center justify-between gap-4">
            {/* Left: Logo + Copyright */}
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8">
                <Image
                  src="/icons/dandelion-logo.svg"
                  alt={`${COMPANY_NAME} Logo`}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <div className="font-headline text-base font-bold text-foreground">
                  {COMPANY_NAME}
                </div>
                <p className={`${TYPOGRAPHY.bodyTiny} text-muted-foreground`}>
                  © 2025 All rights reserved.
                </p>
              </div>
            </div>

            {/* Right: Phone + Email */}
            <div
              className={`flex flex-col items-end gap-2 ${TYPOGRAPHY.bodyTiny}`}
            >
              <a
                href={COMPANY_SMS_HREF}
                aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
                className="flex items-center text-muted-foreground transition-colors hover:text-primary"
              >
                <PhoneIcon className="mr-1.5 h-3.5 w-3.5" />
                {COMPANY_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${COMPANY_EMAIL}`}
                className="flex items-center text-muted-foreground transition-colors hover:text-primary"
              >
                <EmailIcon className="mr-1.5 h-3.5 w-3.5" />
                {COMPANY_EMAIL}
              </a>
            </div>
          </div>

          {/* Social Links + Legal Links on second row */}
          <div className="flex items-center justify-between border-t border-border/50 pt-3">
            <div className="flex items-center gap-2">
              <SocialIconLink
                href={SOCIAL_LINKS.instagram}
                label="Instagram"
                icon={InstagramIcon}
                className="rounded-full bg-popover p-2.5 hover:bg-muted"
                iconClassName="w-5 h-5"
              />
              <SocialIconLink
                href={SOCIAL_LINKS.facebook}
                label="Facebook"
                icon={FacebookIcon}
                className="rounded-full bg-popover p-2.5 hover:bg-muted"
                iconClassName="w-5 h-5"
              />
              <SocialIconLink
                href={SOCIAL_LINKS.google}
                label="Google Reviews"
                icon={GoogleIcon}
                className="rounded-full bg-popover p-2.5 hover:bg-muted"
                iconClassName="w-5 h-5"
              />
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/terms"
                className={`${TYPOGRAPHY.bodyTiny} text-muted-foreground transition-colors hover:text-primary`}
              >
                Terms
              </Link>
              <span
                className={`${TYPOGRAPHY.bodyTiny} text-muted-foreground/30`}
              >
                •
              </span>
              <Link
                href="/privacy"
                className={`${TYPOGRAPHY.bodyTiny} text-muted-foreground transition-colors hover:text-primary`}
              >
                Privacy
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Layout: Single horizontal line */}
        <div className="hidden items-center justify-between gap-6 md:flex">
          {/* Left: Logo + Name + Copyright stacked */}
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8">
              <Image
                src="/icons/dandelion-logo.svg"
                alt={`${COMPANY_NAME} Logo`}
                fill
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="font-headline text-base font-bold text-foreground">
                {COMPANY_NAME}
              </div>
              <p className={`${TYPOGRAPHY.bodyTiny} text-muted-foreground`}>
                © 2025 All rights reserved.
              </p>
            </div>
          </div>

          {/* Right: Social + Contact + Terms */}
          <div className={`flex items-center gap-6 ${TYPOGRAPHY.bodyTiny}`}>
            <div className="flex items-center gap-3">
              <SocialIconLink
                href={SOCIAL_LINKS.instagram}
                label="Instagram"
                icon={InstagramIcon}
                iconClassName="w-4 h-4"
              />
              <SocialIconLink
                href={SOCIAL_LINKS.facebook}
                label="Facebook"
                icon={FacebookIcon}
                iconClassName="w-4 h-4"
              />
              <SocialIconLink
                href={SOCIAL_LINKS.google}
                label="Google Reviews"
                icon={GoogleIcon}
                iconClassName="w-4 h-4"
              />
            </div>
            <span className="text-muted-foreground/30">•</span>
            <a
              href={COMPANY_SMS_HREF}
              aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
              className="flex items-center text-muted-foreground transition-colors hover:text-primary"
            >
              <PhoneIcon className="mr-1.5 h-3.5 w-3.5" />
              {COMPANY_PHONE_DISPLAY}
            </a>
            <span className="text-muted-foreground/30">•</span>
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="flex items-center text-muted-foreground transition-colors hover:text-primary"
            >
              <EmailIcon className="mr-1.5 h-3.5 w-3.5" />
              {COMPANY_EMAIL}
            </a>
            <span className="text-muted-foreground/30">•</span>
            <Link
              href="/terms"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Terms
            </Link>
            <span className="text-muted-foreground/30">•</span>
            <Link
              href="/privacy"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
