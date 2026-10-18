import Image from "next/image";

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
            className="size-11 rounded-full border-2 border-background object-cover object-[center_25%]"
          />
        ))}
      </div>
      <p className="text-[15px] leading-snug text-muted-foreground">
        <span className="block text-base font-bold text-foreground">
          Hi, we&apos;re Olena &amp; Natalia!
        </span>
        <span className="block">We&apos;ve cleaned 500+ Calgary homes</span>
      </p>
    </div>
  );
}
