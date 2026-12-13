"use client";

import { ChevronRight, Plus } from "lucide-react";
import { IconCircle } from "@/components/booking-form/IconCircle";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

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
        <Text
          role="body"
          as="span"
          className="block font-semibold text-foreground"
        >
          {title}
        </Text>
        <Text role="small" as="span" className="block">
          {hint}
        </Text>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <Text
            role="badge"
            className="rounded-full bg-primary px-2 py-0.5 font-bold text-primary-foreground"
          >
            {count}
          </Text>
        )}
        <IconCircle>
          {count > 0 ? (
            <ChevronRight className="size-4" aria-hidden />
          ) : (
            <Plus className="size-4" aria-hidden />
          )}
        </IconCircle>
      </span>
    </Button>
  );
}
