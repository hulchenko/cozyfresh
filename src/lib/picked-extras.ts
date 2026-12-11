import { counted, fridgeLabel, upholsteryParts } from "@/lib/booking-wording";
import { formatDuration } from "@/lib/estimate-view";

export interface ExtrasDetails {
  petHairLevel: string;
  hasBasement: boolean;
  hasLaundryRoom: boolean;
  windows: number;
  staircases: number;
  blindsWindows: number;
  bedsheetChanges: number;
  fridge: string;
  cleanOven: boolean;
  customServiceDescription: string;
  customServiceMinutes: number;
  furniture?: {
    oneSeater: number;
    twoSeater: number;
    threeSeater: number;
    chair: number;
  } | null;
}

export interface PickedExtra {
  kind: "extra" | "upholstery" | "custom";
  text: string;
}

const capitalised = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** The Extras a customer picked, in display order, each with its one wording. */
export function pickedExtras(details: ExtrasDetails): PickedExtra[] {
  const extras = [
    details.petHairLevel !== "none" &&
      `${capitalised(details.petHairLevel)} pet hair`,
    details.hasBasement && "Basement",
    details.hasLaundryRoom && "Laundry room",
    details.windows > 0 && counted(details.windows, "window"),
    details.staircases > 0 && counted(details.staircases, "staircase"),
    details.blindsWindows > 0 &&
      `Blinds on ${counted(details.blindsWindows, "window")}`,
    details.bedsheetChanges > 0 &&
      counted(details.bedsheetChanges, "bedsheet change"),
    fridgeLabel(details.fridge),
    details.cleanOven && "Oven",
  ].filter((text): text is string => Boolean(text));

  return [
    ...extras.map((text): PickedExtra => ({ kind: "extra", text })),
    ...(details.furniture ? upholsteryParts(details.furniture) : []).map(
      (text): PickedExtra => ({ kind: "upholstery", text })
    ),
    ...(details.customServiceMinutes > 0
      ? [
          {
            kind: "custom" as const,
            text: `${details.customServiceDescription} (${formatDuration(details.customServiceMinutes)})`,
          },
        ]
      : []),
  ];
}
