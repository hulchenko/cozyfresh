import { expect, test } from "@playwright/test";
import { CITIES } from "@/types/booking";
import {
  dollars,
  expectedPrice,
  fillBooking,
  lastBookableDate,
  nextSaturday,
  openDate,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
  type Journey,
  WHOLE_FLOOR,
} from "./support/helpers";

// E2E-02 / E2E-03: many realistic journeys. Each one is priced by the pricing
// rules, then checked in four places: the live estimate, the thank-you page,
// the stored booking and the confirmation email.

const services = ["regular", "deep-clean"] as const;

const cases: [string, Journey][] = [
  ...services.flatMap((service) =>
    (["small", "large"] as const).map((size): [string, Journey] => [
      `${service}, ${size} home`,
      {
        service,
        size,
        bedrooms: size === "small" ? 2 : 4,
        bathrooms: size === "small" ? 1 : 3,
      },
    ])
  ),
  ...CITIES.map((city): [string, Journey] => [
    `regular clean in ${city}`,
    { city },
  ]),
  ...(["light", "moderate", "heavy"] as const).map(
    (pets): [string, Journey] => [`${pets} pet hair`, { pets }]
  ),
  ["basement and laundry room", { extras: ["basement", "laundry"] }],
  ["an emptied fridge and the oven", { extras: ["oven"], fridge: "emptied" }],
  [
    "a full fridge and the oven",
    { service: "deep-clean", extras: ["oven"], fridge: "full" },
  ],
  [
    "blinds, bedsheets, stairs and windows",
    { blinds: 6, bedsheets: 3, staircases: 2, windows: 8 },
  ],
  [
    "all the furniture, in Strathmore",
    {
      city: "strathmore",
      furniture: { oneSeater: 2, twoSeater: 1, threeSeater: 1, chair: 6 },
    },
  ],
  [
    "a big family home with everything",
    {
      service: "deep-clean",
      size: "large",
      bedrooms: 5,
      bathrooms: 4,
      windows: 12,
      pets: "heavy",
      extras: ["basement", "laundry", "oven"],
      fridge: "full",
      blinds: 10,
      bedsheets: 5,
      staircases: 3,
      furniture: { twoSeater: 2, threeSeater: 2, chair: 8 },
      city: "okotoks",
      parking: "Visitor P1",
      access: "Door code 4321",
      notes: "Two cats, one allergic child",
    },
  ],
  ["a weekly regular clean", { frequency: "weekly" }],
  [
    "a deep clean that repeats every 2 weeks",
    { service: "deep-clean", size: "large", frequency: "biweekly" },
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
    { size: "large", mainFloor: ["kitchen", "living-room"] },
  ],
  [
    "a deep clean of the pantry and hallways only",
    {
      service: "deep-clean",
      mainFloor: ["pantry", "entrance-hallways"],
    },
  ],
  ["booked far ahead", { date: openDate(60) }],
  ["booked for the last day on offer", { date: lastBookableDate() }],
  ["booked for a Saturday", { date: nextSaturday() }],
];

test.beforeEach(resetWorld);

for (const [name, journey] of cases) {
  test(`E2E-02 ${name}`, async ({ page }) => {
    const price = expectedPrice(journey);
    const date = journey.date ?? openDate();
    const who = await fillBooking(page, { ...journey, date });

    // 1. The live estimate (desktop sidebar).
    await expect(
      page.locator("aside[aria-label='Your estimate']")
    ).toContainText(dollars(price.subtotalCents));

    await submitBooking(page);

    // 2. The thank-you page.
    await expect(page).toHaveURL(/\/thank-you\/[\w-]{32}$/);
    await expect(
      page.getByText(`${dollars(price.subtotalCents)} + GST`)
    ).toBeVisible();

    // 3. The stored booking.
    const [booking] = await storedBookings();
    expect(booking).toMatchObject({
      status: "active",
      booking_date: date,
      customer_email: who.email.toLowerCase(),
      city: journey.city ?? "calgary",
      service_type: journey.service ?? "regular",
      estimated_subtotal_cents: price.subtotalCents,
      travel_fee_cents: price.travelFeeCents,
      gst_cents: price.gstCents,
      estimated_total_cents: price.totalCents,
      billable_hours: price.billableHours,
    });
    expect(booking.frequency).toBe(journey.frequency ?? "one-time");
    expect(booking.main_floor).toEqual(
      WHOLE_FLOOR.filter((area) =>
        (journey.mainFloor ?? WHOLE_FLOOR).includes(area)
      )
    );
    if (journey.parking)
      expect(booking.parking_instructions).toBe(journey.parking);
    if (journey.access) expect(booking.access_details).toBe(journey.access);
    if (journey.notes)
      expect(booking.additional_notes).toContain(journey.notes);

    // 4. The confirmation email.
    const [email] = await outbox.to(who.email);
    expect(email.html).toContain(dollars(price.totalCents));
    expect(email.html).toContain(`/cancel/${booking.cancellation_token}`);
    if (price.travelFeeCents > 0)
      expect(email.html).toContain(dollars(price.travelFeeCents));
    expect((await outbox.to(process.env.ADMIN_EMAIL!)).length).toBe(1);
  });
}
