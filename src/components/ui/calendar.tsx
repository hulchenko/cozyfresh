"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Locale,
} from "react-day-picker";

import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  locale,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaultClassNames = getDefaultClassNames();
  const navButton =
    "inline-flex size-9 items-center justify-center rounded-md text-primary hover:bg-primary/10 aria-disabled:opacity-50";

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-2",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      locale={locale}
      classNames={{
        root: cn(defaultClassNames.root),
        months: cn(
          "relative mx-auto w-full max-w-sm",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col", defaultClassNames.month),
        nav: cn(
          "absolute top-0 right-0 flex h-11 items-center",
          defaultClassNames.nav
        ),
        button_previous: cn(navButton, defaultClassNames.button_previous),
        button_next: cn(navButton, defaultClassNames.button_next),
        month_caption: cn(
          "flex h-11 items-center pr-20",
          defaultClassNames.month_caption
        ),
        caption_label: cn(
          "text-lg font-bold text-foreground select-none",
          defaultClassNames.caption_label
        ),
        month_grid: cn(
          "w-full table-fixed border-collapse",
          defaultClassNames.month_grid
        ),
        weekdays: cn(defaultClassNames.weekdays),
        weekday: cn(
          "py-2 text-center text-[length:smaller] leading-5 font-medium text-muted-foreground opacity-75 select-none",
          defaultClassNames.weekday
        ),
        week: cn("h-11", defaultClassNames.week),
        day: cn("h-11 p-0 align-middle select-none", defaultClassNames.day),
        today: cn("bg-transparent", defaultClassNames.today),
        outside: cn(defaultClassNames.outside),
        disabled: cn("opacity-50", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => (
          <div
            data-slot="calendar"
            ref={rootRef}
            className={cn(className)}
            {...props}
          />
        ),
        Chevron: ({ className, orientation, ...props }) =>
          orientation === "left" ? (
            <ChevronLeftIcon className={cn("size-4", className)} {...props} />
          ) : (
            <ChevronRightIcon className={cn("size-4", className)} {...props} />
          ),
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  // Busy-day marks stay filled. Only closed booking days are struck through.
  const struck = modifiers.disabled && !modifiers.booked && !modifiers.blocked;

  return (
    <Button
      variant="quiet"
      size="icon"
      data-day={day.date.toLocaleDateString(locale?.code)}
      className={cn(
        "size-[42px] min-h-0 min-w-0 rounded-full border-2 border-transparent bg-transparent p-0 leading-none font-normal text-foreground shadow-none hover:bg-transparent hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-100",
        struck && "line-through",
        modifiers.booked && "bg-primary/20 font-semibold",
        modifiers.blocked && "bg-highlight/40 font-semibold",
        // Prod day-picker paints today with the CSS color keyword `blue`.
        modifiers.today && "text-[blue] hover:text-[blue]",
        modifiers.selected &&
          "border-primary bg-primary/20 font-bold text-primary hover:bg-primary/20 hover:text-primary",
        className
      )}
      {...props}
      ref={ref}
    />
  );
}

export { Calendar, CalendarDayButton };
