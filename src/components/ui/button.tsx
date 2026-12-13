"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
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
        outline:
          "border border-border bg-card px-4 shadow-xs hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "",
        icon: "min-w-11 px-0",
        "icon-sm": "min-w-11 px-0",
        lg: `min-h-14 px-8 ${textRoles.controlLarge.classes} font-bold`,
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & { loading?: boolean };

function LinkButton({
  render,
  className,
  ...props
}: { render: React.ReactElement } & React.ComponentProps<"a">) {
  return useRender({ render, props: { className, ...props } });
}

/** Pass `render={<Link href="…" />}` to get a link that looks like a button. */
function Button({
  className,
  variant,
  size,
  render,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  const content = (
    <>
      {loading && <Loader2 aria-hidden className="animate-spin" />}
      {children}
    </>
  );
  if (render) {
    const inactive = disabled || loading;
    return (
      <LinkButton
        render={render as React.ReactElement}
        className={cn(classes, inactive && "pointer-events-none opacity-50")}
        aria-disabled={inactive || undefined}
        aria-busy={loading || undefined}
        tabIndex={inactive ? -1 : undefined}
        {...(props as React.ComponentProps<"a">)}
      >
        {content}
      </LinkButton>
    );
  }
  return (
    <ButtonPrimitive
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {content}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
