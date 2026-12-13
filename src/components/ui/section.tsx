import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";

const sectionVariants = cva("", {
  variants: {
    spacing: {
      default: "pt-12 pb-8 sm:pt-24 sm:pb-16",
      compact: "py-8 sm:py-12",
      belowHeader: "pt-40 pb-16",
    },
    anchor: {
      true: "scroll-mt-8 sm:scroll-mt-0",
      false: "",
    },
  },
  defaultVariants: { spacing: "default", anchor: false },
});

export function Section({
  spacing,
  anchor,
  className,
  ...props
}: VariantProps<typeof sectionVariants> & HTMLAttributes<HTMLElement>) {
  return (
    <section
      {...props}
      className={cn(sectionVariants({ spacing, anchor }), className)}
    />
  );
}

export function SectionSubtitle({
  className,
  ...props
}: Omit<HTMLAttributes<HTMLElement>, "role">) {
  return (
    <Text
      {...props}
      role="body"
      className={cn("mx-auto mt-2 max-w-2xl sm:mt-4", className)}
    />
  );
}

export function SectionHeader({
  id,
  as,
  subtitle,
  children,
}: {
  id: string;
  as?: "h1" | "h2";
  subtitle: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mb-8 text-center sm:mb-16">
      <Text role="heading" as={as} id={id}>
        {children}
      </Text>
      <SectionSubtitle>{subtitle}</SectionSubtitle>
    </div>
  );
}
