"use client";

import { Button } from "@/components/ui/button";
import { COMPANY_SMS_HREF } from "@/lib/constants";
import { trackContact } from "@/lib/meta-pixel";
import { cn } from "@/lib/utils";

export function SmsCta({ className }: { className?: string }) {
  return (
    <Button
      size="lg"
      variant="secondary"
      className={cn("h-14 w-full text-lg px-8", className)}
      asChild
    >
      <a href={COMPANY_SMS_HREF} onClick={() => trackContact("sms")}>
        Text Us
      </a>
    </Button>
  );
}
