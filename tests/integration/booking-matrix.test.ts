import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import { book } from "@/lib/booking-lifecycle";
import { estimate, formatCents } from "@/lib/estimate";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import { emailsTo, resetEmails } from "../setup/fake-resend";
import {
  CITIES,
  makeDetails,
  makeSubmission,
  type Overrides,
} from "../helpers/fixtures";

// Frozen at Tue 2026-11-03 10:00 Edmonton.
const ADMIN = process.env.ADMIN_EMAIL!;
const noFurniture = { oneSeater: 0, twoSeater: 0, threeSeater: 0, chair: 0 };

const cases: [string, Overrides][] = [
  ["regular, small home", { bedrooms: 2, bathrooms: 1 }],
  ["regular, large home", { squareFootage: 1200, bedrooms: 4, bathrooms: 3 }],
  ["deep clean, small home", { serviceType: "deep-clean" }],
  [
    "deep clean, large home",
    {
      serviceType: "deep-clean",
      squareFootage: 1200,
      bedrooms: 4,
      bathrooms: 3,
    },
  ],
  ...CITIES.map((city): [string, Overrides] => [
    `regular clean in ${city}`,
    { city },
  ]),
  ...(["light", "moderate", "heavy"] as const).map(
    (pets): [string, Overrides] => [`${pets} pet hair`, { petHairLevel: pets }]
  ),
  ["basement and laundry room", { hasBasement: true, hasLaundryRoom: true }],
  ["an emptied fridge and the oven", { fridge: "emptied", cleanOven: true }],
  [
    "a deep clean with a full fridge and the oven",
    { serviceType: "deep-clean", fridge: "full", cleanOven: true },
  ],
  [
    "blinds, bedsheets, stairs and windows",
    { blindsWindows: 6, bedsheetChanges: 3, staircases: 2, windows: 8 },
  ],
  [
    "all the furniture, in Strathmore",
    {
      city: "strathmore",
      furnitureCleaning: {
        oneSeater: 2,
        twoSeater: 1,
        threeSeater: 1,
        chair: 6,
      },
    },
  ],
  [
    "a big family home with everything",
    {
      serviceType: "deep-clean",
      squareFootage: 1200,
      bedrooms: 5,
      bathrooms: 4,
      windows: 12,
      petHairLevel: "heavy",
      hasBasement: true,
      hasLaundryRoom: true,
      cleanOven: true,
      fridge: "full",
      blindsWindows: 10,
      bedsheetChanges: 5,
      staircases: 3,
      furnitureCleaning: {
        ...noFurniture,
        twoSeater: 2,
        threeSeater: 2,
        chair: 8,
      },
      city: "okotoks",
    },
  ],
  ["a weekly regular clean", { frequency: "weekly" }],
  [
    "a deep clean that repeats every 2 weeks",
    { serviceType: "deep-clean", squareFootage: 1200, frequency: "biweekly" },
  ],
  [
    "a monthly regular clean in Cochrane",
    { frequency: "monthly", city: "cochrane" },
  ],
  [
    "a bachelor suite, kitchen only",
    { bedrooms: 1, bathrooms: 1, mainFloor: ["kitchen"] },
  ],
  [
    "the kitchen and living room, in a large home",
    { squareFootage: 1200, mainFloor: ["kitchen", "living-room"] },
  ],
  [
    "a deep clean of the pantry and hallways only",
    { serviceType: "deep-clean", mainFloor: ["pantry", "entrance-hallways"] },
  ],
  [
    "a custom service of 45 minutes",
    {
      customServiceDescription: "Clean the balcony",
      customServiceMinutes: 45,
    },
  ],
  ["a Saturday", { selectedDate: "2026-11-07" }],
  ["far ahead", { selectedDate: "2027-01-04" }],
  ["the last day on offer", { selectedDate: "2027-02-03" }],
];

const storedRow = async () => {
  const { data } = await getTestDb().from("bookings").select("*");
  expect(data).toHaveLength(1);
  return data![0];
};

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  freezeClock();
});
afterEach(unfreezeClock);

describe("every journey is stored and emailed at the price the rules give", () => {
  it.each(cases)("%s", async (_name, overrides) => {
    const price = estimate(makeDetails(overrides));
    const submission = makeSubmission(overrides);

    const result = await book(submission as never);
    expect(result.success).toBe(true);

    const row = await storedRow();
    expect(row).toMatchObject({
      status: "active",
      booking_date: submission.selectedDate,
      city: submission.city,
      service_type: submission.serviceType,
      frequency: submission.frequency,
      main_floor: submission.mainFloor,
      estimated_subtotal_cents: price.subtotalCents,
      travel_fee_cents: price.travelFeeCents,
      gst_cents: price.gstCents,
      estimated_total_cents: price.totalCents,
      billable_hours: price.billableHours,
    });

    const [confirmation] = emailsTo("anna@example.com");
    const html = await render(confirmation.react as never);
    expect(html).toContain(formatCents(price.totalCents));
    expect(html).toContain(`/cancel/${row.cancellation_token}`);
    if (price.travelFeeCents > 0)
      expect(html).toContain(formatCents(price.travelFeeCents));
    expect(emailsTo(ADMIN)).toHaveLength(1);
  });
});
