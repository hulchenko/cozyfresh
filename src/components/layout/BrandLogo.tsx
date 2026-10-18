import Image from "next/image";
import { COMPANY_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ className, priority }: BrandLogoProps) {
  return (
    <div className={cn("relative", className)}>
      <Image
        src="/icons/dandelion-logo.svg"
        alt={`${COMPANY_NAME} Logo`}
        fill
        className="object-contain drop-shadow-sm"
        priority={priority}
      />
    </div>
  );
}
