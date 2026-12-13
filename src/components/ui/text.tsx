import {
  createElement,
  type AriaRole,
  type ElementType,
  type HTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export const textRoles = {
  title: {
    tag: "h1",
    classes:
      "text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl",
  },
  heading: {
    tag: "h2",
    classes:
      "text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl",
  },
  subheading: {
    tag: "h3",
    classes:
      "text-xl font-semibold leading-tight tracking-tight text-foreground sm:text-2xl",
  },
  body: {
    tag: "p",
    classes: "text-base leading-relaxed text-muted-foreground",
  },
  small: { tag: "p", classes: "text-sm leading-normal text-muted-foreground" },
  label: {
    tag: "span",
    classes: "text-sm font-medium leading-none text-foreground",
  },
  stat: {
    tag: "div",
    classes: "text-xl font-semibold text-foreground sm:text-2xl",
  },
  price: {
    tag: "p",
    classes: "text-3xl font-extrabold leading-none tracking-tight text-primary",
  },
  badge: { tag: "span", classes: "text-xs font-semibold sm:text-sm" },
  control: { tag: "span", classes: "text-base" },
  controlSmall: { tag: "span", classes: "text-sm" },
  controlLarge: { tag: "span", classes: "text-lg lg:text-xl" },
} as const;

export type TextRole = keyof typeof textRoles;

export function Text({
  role,
  as,
  ariaRole,
  className,
  ...props
}: {
  role: TextRole;
  as?: ElementType;
  ariaRole?: AriaRole;
} & HTMLAttributes<HTMLElement>) {
  const { tag, classes } = textRoles[role];
  return createElement(as ?? tag, {
    ...props,
    role: ariaRole,
    className: cn(classes, className),
  });
}
