"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { MessengerIcon } from "@/components/icons";
import { messengerHref } from "@/lib/messenger";
import { trackContact } from "@/lib/meta-pixel";
import { cn } from "@/lib/utils";

export function MessengerCta({ className }: { className?: string }) {
  // The server renders the default link; the webview-specific one swaps in after hydration.
  const userAgent = useSyncExternalStore(
    () => () => {},
    () => navigator.userAgent,
    () => ""
  );
  return (
    <Button
      size="lg"
      className={cn(
        "h-14 w-full text-lg px-8 border-0 text-white shadow-lift bg-messenger hover:text-white hover:brightness-110 [&_svg]:size-7",
        className
      )}
      asChild
    >
      <a
        href={messengerHref(userAgent)}
        onClick={() => trackContact("messenger")}
      >
        <MessengerIcon />
        Message Us
      </a>
    </Button>
  );
}
