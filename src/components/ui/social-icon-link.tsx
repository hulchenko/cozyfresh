import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

type SocialIconLinkProps = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  className?: string;
  iconClassName?: string;
};

export function SocialIconLink({
  href,
  label,
  icon: Icon,
  className,
  iconClassName,
}: SocialIconLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(
        "text-muted-foreground hover:text-primary transition-colors",
        className
      )}
    >
      <Icon className={iconClassName} />
    </a>
  );
}
