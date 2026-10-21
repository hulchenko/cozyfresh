"use client";

import { Button } from "@/components/ui/button";
import { MessengerIcon } from "@/components/icons";
import { SOCIAL_LINKS } from "@/lib/constants";
import { trackContact } from "@/lib/meta-pixel";
import { cn } from "@/lib/utils";

export function MessengerCta({ className }: { className?: string }) {
  return (
    <Button
      size="lg"
      className={cn(
        "h-14 w-full text-lg px-8 border-0 text-white shadow-md shadow-[#0078FF]/15 bg-[linear-gradient(135deg,#00C6FF_0%,#0078FF_100%)] hover:text-white hover:brightness-110 [&_svg]:size-7",
        className
      )}
      asChild
    >
      <a
        href={SOCIAL_LINKS.messenger}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackContact("messenger")}
      >
        <MessengerIcon />
        Message Us
      </a>
    </Button>
  );
}
