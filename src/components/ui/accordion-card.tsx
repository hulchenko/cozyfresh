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
      className="overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-popover to-card px-6"
    >
      <AccordionTrigger className="py-6 text-left text-foreground transition-colors hover:text-primary hover:no-underline">
        {trigger}
      </AccordionTrigger>
      <AccordionContent className={cn("pb-6 pt-2", contentClassName)}>
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}
