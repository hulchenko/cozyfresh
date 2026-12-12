"use client";

import { ChevronRight, Plus } from "lucide-react";
import { IconCircle } from "@/components/booking-form/IconCircle";
import { Button } from "@/components/ui/button";

export function OptionalButton({
  title,
  hint,
  count,
  onClick,
}: {
  title: string;
  hint: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      onClick={onClick}
      className="h-auto w-full justify-between gap-3 rounded-lg border-dashed px-3 py-2.5 text-left font-normal hover:bg-card hover:text-foreground hover:border-primary"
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
    </Button>
  );
}
