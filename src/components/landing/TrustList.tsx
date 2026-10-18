import { CheckIcon } from "@/components/icons";

const TRUST_POINTS = [
  "Insured & bonded",
  "Same fixed rate, no surprises",
  "Calgary + within 50 km",
];

export function TrustList() {
  return (
    <ul className="space-y-2">
      {TRUST_POINTS.map((point) => (
        <li key={point} className="flex items-center gap-3 text-base">
          <CheckIcon className="size-5 shrink-0 text-primary" />
          {point}
        </li>
      ))}
    </ul>
  );
}
