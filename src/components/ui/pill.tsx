"use client";

import { isValidElement } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { textRoles } from "@/components/ui/text";
import { cn } from "@/lib/utils";

const quietOff =
  "bg-card text-muted-foreground hover:bg-background hover:text-foreground";

const pillVariants = cva(
  "inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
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
        lg: `min-h-11 px-4 py-2.5 sm:px-5 ${textRoles.controlLarge.classes}`,
        icon: "min-h-11 min-w-11 rounded-full bg-muted p-2 hover:bg-border sm:bg-transparent sm:p-0 sm:hover:bg-transparent",
        bare: "min-h-11",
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

function isButton(render: PillProps["render"]) {
  return !render || (isValidElement(render) && render.type === "button");
}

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
      type: isButton(render) ? "button" : undefined,
      ...props,
      className: cn(pillVariants({ tone, size, selected }), className),
    },
  });
}

export { Pill };
