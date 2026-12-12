import { createElement, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const textRoles = {
  title: [
    "h1",
    "text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl",
  ],
  heading: [
    "h2",
    "text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl",
  ],
  subheading: [
    "h3",
    "text-xl font-semibold leading-tight tracking-tight text-foreground sm:text-2xl",
  ],
  body: ["p", "text-base leading-relaxed text-muted-foreground"],
  small: ["p", "text-sm leading-normal text-muted-foreground"],
  label: ["span", "text-sm font-medium leading-none text-foreground"],
  stat: ["div", "text-xl font-semibold text-foreground sm:text-2xl"],
  badge: ["span", "text-xs font-semibold sm:text-sm"],
} as const;

export type TextRole = keyof typeof textRoles;

export function Text({
  role,
  as,
  className,
  ...props
}: {
  role: TextRole;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const [tag, classes] = textRoles[role];
  return createElement(as ?? tag, {
    ...props,
    "data-text": role,
    className: cn(classes, className),
  });
}
