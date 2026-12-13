import {
  COMPANY_PHONE,
  COMPANY_PHONE_DISPLAY,
  COMPANY_SMS_HREF,
} from "@/lib/constants";
import { Text } from "@/components/ui/text";

interface StatusCardProps {
  icon?: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}

export function StatusCard({
  icon,
  title,
  children,
  actions,
}: StatusCardProps) {
  return (
    <section className="min-h-screen bg-background flex items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center">
        {icon && <div className="mb-4 flex justify-center">{icon}</div>}
        <Text role="subheading" as="h1" className="mb-2">
          {title}
        </Text>
        {children && (
          <div className="text-muted-foreground mb-6">{children}</div>
        )}
        {actions && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}

export function ContactFallback() {
  return (
    <>
      <a href={COMPANY_SMS_HREF} className="text-primary font-semibold">
        Text us
      </a>{" "}
      or call{" "}
      <a href={`tel:${COMPANY_PHONE}`} className="text-primary font-semibold">
        {COMPANY_PHONE_DISPLAY}
      </a>
    </>
  );
}
