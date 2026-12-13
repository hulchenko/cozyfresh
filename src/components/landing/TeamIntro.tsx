import Image from "next/image";
import { Text } from "@/components/ui/text";

const TEAM_PHOTOS = ["/images/staff-1.webp", "/images/staff-2.webp"];

export function TeamIntro() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-3">
        {TEAM_PHOTOS.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={44}
            height={44}
            // eslint-disable-next-line no-restricted-syntax -- staff photo crop
            className="size-11 rounded-full border-2 border-background object-cover object-[center_25%]"
          />
        ))}
      </div>
      <Text role="small" className="leading-snug">
        <Text role="body" as="span" className="block font-bold text-foreground">
          Hi, we&apos;re Olena and Natalia!
        </Text>
        <span className="block">We&apos;ve cleaned 500+ Calgary homes</span>
      </Text>
    </div>
  );
}
