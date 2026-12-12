"use client";

import { ChevronRight, Plus } from "lucide-react";
import { IconCircle } from "@/components/booking-form/IconCircle";
import { cn } from "@/lib/utils";

export function OptionalButton({
  title,
  hint,
  count,
  onClick,
  className,
}: {
  title: string;
  hint: string;
  count: number;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg border border-dashed border-muted-foreground/40 bg-card px-3 py-2.5 text-left transition-colors hover:border-primary",
        className
      )}
    >
      <span>
        <span className="block text-base font-semibold text-foreground">
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
            {count}
          </span>
        )}
        <IconCircle>
          {count > 0 ? <ChevronRight aria-hidden /> : <Plus aria-hidden />}
        </IconCircle>
      </span>
    </button>
  );
}
