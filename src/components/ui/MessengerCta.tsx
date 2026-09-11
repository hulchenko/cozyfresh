import { Button } from "@/components/ui/button";
import { MessengerIcon } from "@/components/icons";
import { SOCIAL_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function MessengerCta({ className }: { className?: string }) {
  return (
    <Button
      size="lg"
      className={cn(
        "h-14 w-full border-0 bg-[linear-gradient(135deg,#00C6FF_0%,#0078FF_100%)] px-8 text-lg text-white shadow-md shadow-[#0078FF]/15 hover:text-white hover:brightness-110 sm:w-64 [&_svg]:size-7",
        className
      )}
      asChild
    >
      <a
        href={SOCIAL_LINKS.messenger}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessengerIcon />
        Message Us
      </a>
    </Button>
  );
}
