"use client";

import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { textRoles } from "@/components/ui/text";
import { cn } from "@/lib/utils";

const quietOff =
  "bg-card text-muted-foreground hover:bg-background hover:text-foreground";

const pillVariants = cva(
  "inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      tone: {
        nav: "rounded-full",
        cta: "rounded-full border font-bold",
        tab: "rounded-md border text-center",
        outline:
          "rounded-md border border-border bg-background font-medium shadow-xs hover:bg-accent hover:text-accent-foreground",
        primary: "rounded-md text-center",
        warning: "rounded-md text-center",
        destructive: "rounded-md text-center",
        link: "text-muted-foreground hover:text-primary",
      },
      selected: { true: "", false: "" },
      size: {
        sm: `min-h-11 px-4 py-2.5 ${textRoles.controlSmall.classes}`,
        md: `min-h-11 px-3.5 py-2.5 sm:px-5 ${textRoles.controlLarge.classes}`,
        lg: `min-h-11 px-4 py-2.5 sm:px-5 ${textRoles.controlLarge.classes}`,
        icon: "rounded-full bg-muted p-2 hover:bg-border sm:bg-transparent sm:p-0 sm:hover:bg-transparent",
        bare: "",
      },
    },
    compoundVariants: [
      {
        tone: "nav",
        selected: false,
        class: "text-foreground hover:bg-muted hover:text-primary",
      },
      {
        tone: "nav",
        selected: true,
        class: "bg-accent text-accent-foreground",
      },
      {
        tone: "cta",
        selected: false,
        class: "border-primary text-primary hover:bg-primary/10",
      },
      {
        tone: "cta",
        selected: true,
        class: "border-transparent bg-accent text-accent-foreground",
      },
      { tone: "tab", selected: false, class: `border-transparent ${quietOff}` },
      {
        tone: "tab",
        selected: true,
        class: "border-foreground bg-card text-foreground",
      },
      { tone: "primary", selected: false, class: quietOff },
      {
        tone: "primary",
        selected: true,
        class: "bg-primary text-primary-foreground",
      },
      { tone: "warning", selected: false, class: quietOff },
      {
        tone: "warning",
        selected: true,
        class: "bg-warning text-primary-foreground",
      },
      { tone: "destructive", selected: false, class: quietOff },
      {
        tone: "destructive",
        selected: true,
        class: "bg-destructive text-destructive-foreground",
      },
    ],
    defaultVariants: { tone: "nav", size: "sm", selected: false },
  }
);

type PillProps = Omit<useRender.ComponentProps<"button">, "ref"> &
  Omit<VariantProps<typeof pillVariants>, "selected"> & { selected?: boolean };

/** Pass `render={<Link href="…" />}` to get a link. It is a button by default. */
function Pill({
  tone,
  size,
  selected = false,
  className,
  render,
  ...props
}: PillProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: {
      type: render ? undefined : "button",
      ...props,
      className: cn(pillVariants({ tone, size, selected }), className),
    },
  });
}

export { Pill };
