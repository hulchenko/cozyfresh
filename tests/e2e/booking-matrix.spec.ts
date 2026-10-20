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
} from "./support/helpers";

// E2E-02 / E2E-03: many realistic journeys. Each one is priced by the pricing
// rules, then checked in four places: the live estimate, the thank-you page,
// the stored booking and the confirmation email.

const services = ["regular", "deep-clean", "move-in-out", "airbnb"] as const;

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
  ["weekly regular clean", { frequency: "weekly" }],
  [
    "every 2 weeks, deep clean",
    { service: "deep-clean", frequency: "biweekly", size: "large" },
  ],
  [
    "monthly regular clean in Cochrane",
    { frequency: "monthly", city: "cochrane" },
  ],
  ...(["light", "moderate", "heavy"] as const).map(
    (pets): [string, Journey] => [`${pets} pet hair`, { pets }]
  ),
  ["basement and laundry room", { extras: ["basement", "laundry"] }],
  ["fridge and oven", { service: "deep-clean", extras: ["fridge", "oven"] }],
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
      kitchens: 2,
      windows: 12,
      pets: "heavy",
      extras: ["basement", "laundry", "fridge", "oven"],
      blinds: 10,
      bedsheets: 5,
      staircases: 3,
      furniture: { twoSeater: 2, threeSeater: 2, chair: 8 },
      city: "okotoks",
      frequency: "monthly",
      parking: "Visitor P1",
      access: "Door code 4321",
      notes: "Two cats, one allergic child",
    },
  ],
  ["a bachelor suite", { bedrooms: 1, bathrooms: 1, kitchens: 1 }],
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

    // 1. The live estimate on the review step (desktop sidebar).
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
    const recurring =
      journey.frequency &&
      ["regular", "deep-clean", undefined].includes(journey.service);
    expect(booking.frequency).toBe(recurring ? journey.frequency : "one-time");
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
