import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { textRoles } from "@/components/ui/text";

const buttonVariants = cva(
  `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md ${textRoles.control.classes} font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0`,
  {
    variants: {
      variant: {
        primary:
          "bg-primary px-4 text-primary-foreground shadow-xs hover:bg-primary/90",
        secondary:
          "border border-border bg-card px-4 shadow-xs hover:bg-accent hover:text-accent-foreground",
        quiet: "hover:bg-accent hover:text-accent-foreground",
        destructive:
          "bg-destructive px-4 text-destructive-foreground shadow-xs hover:bg-destructive/90",
        link: "text-primary underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "",
        lg: `min-h-14 px-8 ${textRoles.controlLarge.classes} font-bold`,
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 aria-hidden className="animate-spin" />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button };
