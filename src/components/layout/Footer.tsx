import Image from "next/image";
import { PhoneIcon, EmailIcon } from "@/components/icons";
import { COMPANY_NAME, COMPANY_EMAIL, COMPANY_PHONE, COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { TYPOGRAPHY } from "@/lib/styles";

export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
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

          <div className={`flex flex-col sm:flex-row items-center gap-4 ${TYPOGRAPHY.bodyTiny}`}>
            <a
              href={`tel:${COMPANY_PHONE}`}
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <PhoneIcon className="w-3.5 h-3.5 mr-1.5" />
              {COMPANY_PHONE_DISPLAY}
            </a>

            <div className="hidden sm:block w-px h-3 bg-dark-border" />

            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <EmailIcon className="w-3.5 h-3.5 mr-1.5" />
              {COMPANY_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
