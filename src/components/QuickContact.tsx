import { MessengerCta } from "@/components/MessengerCta";
import { SmsCta } from "@/components/SmsCta";
import { cn } from "@/lib/utils";

const CHAT_CTA_CLASS = "h-12 flex-1 px-4 text-base";

export function QuickContact({ className }: { className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-md", className)}>
      <div className="flex flex-wrap gap-2">
        <MessengerCta className={CHAT_CTA_CLASS} />
        <SmsCta className={CHAT_CTA_CLASS} />
      </div>
      <p className="mt-3 text-center text-[13px] text-muted-foreground">
        or send us a message
      </p>
    </div>
  );
}
