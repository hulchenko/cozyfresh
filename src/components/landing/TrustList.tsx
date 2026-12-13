import { MapPin, ShieldCheck, Tag } from "lucide-react";
import { Text } from "@/components/ui/text";

const TRUST_POINTS = [
  { label: "Insured", Icon: ShieldCheck },
  { label: "Upfront price", Icon: Tag },
  { label: "Calgary +50 km", Icon: MapPin },
];

export function TrustList() {
  return (
    <Text
      role="badge"
      as="ul"
      className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-border bg-muted px-4 py-2 font-semibold"
    >
      {TRUST_POINTS.map(({ label, Icon }) => (
        <li key={label} className="flex items-center gap-1.5 whitespace-nowrap">
          <Icon className="size-3.5 text-primary" aria-hidden />
          {label}
        </li>
      ))}
    </Text>
  );
}
