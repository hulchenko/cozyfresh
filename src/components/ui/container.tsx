import { createElement, type ElementType, type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const containerVariants = cva("mx-auto w-full px-4 sm:px-6 lg:px-8", {
  variants: {
    width: {
      page: "max-w-7xl",
      prose: "max-w-4xl",
    },
  },
  defaultVariants: { width: "page" },
});

export function Container({
  width,
  as = "div",
  className,
  ...props
}: {
  as?: ElementType;
} & VariantProps<typeof containerVariants> &
  HTMLAttributes<HTMLElement>) {
  return createElement(as, {
    ...props,
    className: cn(containerVariants({ width }), className),
  });
}
