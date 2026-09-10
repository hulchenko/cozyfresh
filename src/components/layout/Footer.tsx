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

export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Mobile Layout: Two rows */}
        <div className="md:hidden">
          <div className="flex items-center justify-between gap-4 mb-3">
            {/* Left: Logo + Copyright */}
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8">
                <Image
                  src="/icons/dandelion-logo.svg"
                  alt={`${COMPANY_NAME} Logo`}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <div className="font-headline text-base font-bold text-light-text">
                  {COMPANY_NAME}
                </div>
                <p className={`${TYPOGRAPHY.bodyTiny} text-light-subtle`}>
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
                className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
              >
                <PhoneIcon className="w-3.5 h-3.5 mr-1.5" />
                {COMPANY_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${COMPANY_EMAIL}`}
                className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
              >
                <EmailIcon className="w-3.5 h-3.5 mr-1.5" />
                {COMPANY_EMAIL}
              </a>
            </div>
          </div>

          {/* Social Links + Legal Links on second row */}
          <div className="pt-3 border-t border-dark-border/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-dark-elevated rounded-full text-light-muted hover:text-neon-mint-400 hover:bg-dark-border transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-dark-elevated rounded-full text-light-muted hover:text-neon-mint-400 hover:bg-dark-border transition-colors"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_LINKS.google}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-dark-elevated rounded-full text-light-muted hover:text-neon-mint-400 hover:bg-dark-border transition-colors"
                aria-label="Google Reviews"
              >
                <GoogleIcon className="w-5 h-5" />
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/terms"
                className={`${TYPOGRAPHY.bodyTiny} text-light-subtle hover:text-neon-mint-400 transition-colors`}
              >
                Terms
              </Link>
              <span className={`${TYPOGRAPHY.bodyTiny} text-light-subtle/30`}>
                •
              </span>
              <Link
                href="/privacy"
                className={`${TYPOGRAPHY.bodyTiny} text-light-subtle hover:text-neon-mint-400 transition-colors`}
              >
                Privacy
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Layout: Single horizontal line */}
        <div className="hidden md:flex items-center justify-between gap-6">
          {/* Left: Logo + Name + Copyright stacked */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8">
              <Image
                src="/icons/dandelion-logo.svg"
                alt={`${COMPANY_NAME} Logo`}
                fill
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="font-headline text-base font-bold text-light-text">
                {COMPANY_NAME}
              </div>
              <p className={`${TYPOGRAPHY.bodyTiny} text-light-subtle`}>
                © 2025 All rights reserved.
              </p>
            </div>
          </div>

          {/* Right: Social + Contact + Terms */}
          <div className={`flex items-center gap-6 ${TYPOGRAPHY.bodyTiny}`}>
            <div className="flex items-center gap-3">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-subtle hover:text-neon-mint-400 transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-subtle hover:text-neon-mint-400 transition-colors"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href={SOCIAL_LINKS.google}
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-subtle hover:text-neon-mint-400 transition-colors"
                aria-label="Google Reviews"
              >
                <GoogleIcon className="w-4 h-4" />
              </a>
            </div>
            <span className="text-light-subtle/30">•</span>
            <a
              href={COMPANY_SMS_HREF}
              aria-label={`Text ${COMPANY_PHONE_DISPLAY}`}
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <PhoneIcon className="w-3.5 h-3.5 mr-1.5" />
              {COMPANY_PHONE_DISPLAY}
            </a>
            <span className="text-light-subtle/30">•</span>
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <EmailIcon className="w-3.5 h-3.5 mr-1.5" />
              {COMPANY_EMAIL}
            </a>
            <span className="text-light-subtle/30">•</span>
            <Link
              href="/terms"
              className="text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              Terms
            </Link>
            <span className="text-light-subtle/30">•</span>
            <Link
              href="/privacy"
              className="text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
