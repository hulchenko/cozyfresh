import { MessengerCta } from "@/components/MessengerCta";
import { SmsCta } from "@/components/SmsCta";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";

const CHAT_CTA_CLASS = "flex-1 px-4";

export function QuickContact({ className }: { className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-md", className)}>
      <div className="flex flex-wrap gap-2">
        <MessengerCta className={CHAT_CTA_CLASS} />
        <SmsCta className={CHAT_CTA_CLASS} />
      </div>
      <Text role="small" className="mt-3 text-center">
        or send us a message
      </Text>
    </div>
  );
}
