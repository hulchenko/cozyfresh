import type { ReactNode } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

type AccordionCardProps = {
  value: string;
  trigger: ReactNode;
  children: ReactNode;
  contentClassName?: string;
};

export function AccordionCard({
  value,
  trigger,
  children,
  contentClassName,
}: AccordionCardProps) {
  return (
    <AccordionItem
      value={value}
      className="border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-popover to-card overflow-hidden"
    >
      <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-6">
        {trigger}
      </AccordionTrigger>
      <AccordionContent className={cn("pb-6 pt-2", contentClassName)}>
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}
