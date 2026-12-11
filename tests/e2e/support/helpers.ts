import "./env";
import { expect, type Locator, type Page } from "@playwright/test";
import { addDays, businessDate, isBookableDate } from "@/lib/business-calendar";
import { calculateBookingPrice, formatCents } from "@/lib/pricing-calculator";
import { CITY_LABELS } from "@/lib/pricing-config";
import type { BookingDetails, City } from "@/types/booking";
import { getTestDb, truncateAll } from "../../setup/db";
import { outbox } from "./fake-resend-server";

export { outbox };
export const db = getTestDb;

export async function resetWorld() {
  await truncateAll();
  await outbox.clear();
}

/** The nth bookable day from now: at least two days out (clear of the 5pm cutoff), never a Sunday. */
export function openDate(nth = 0): string {
  let date = addDays(businessDate(), 2);
  let found = -1;
  for (;;) {
    if (new Date(`${date}T00:00:00Z`).getUTCDay() !== 0) {
      found += 1;
      if (found === nth) return date;
    }
    date = addDays(date, 1);
  }
}

export const customer = (overrides: Partial<Record<string, string>> = {}) => ({
  name: "Anna Smith",
  email: `anna.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`,
  phone: "(403) 555-0123",
  address: "123 Main St SW",
  ...overrides,
});

export const SERVICE_LABELS = {
  regular: "Regular",
  "deep-clean": "Deep clean",
} as const;

export const FREQUENCY_LABELS = {
  "one-time": "Just this once",
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  monthly: "Monthly",
} as const;

const PET_LABELS = {
  none: "No pets",
  light: "Light",
  moderate: "Moderate",
  heavy: "Heavy",
} as const;

const EXTRA_LABELS = {
  basement: "Basement",
  laundry: "Laundry room",
  oven: "Oven (deep clean)",
} as const;

export const MAIN_FLOOR_LABELS = {
  kitchen: "Kitchen",
  "living-room": "Living room",
  "dining-room": "Dining room",
  pantry: "Pantry",
  "entrance-hallways": "Entrance and hallways",
} as const;

export type MainFloorArea = keyof typeof MAIN_FLOOR_LABELS;

/** The areas in the table's order; the form starts with all of them. */
export const WHOLE_FLOOR = Object.keys(MAIN_FLOOR_LABELS) as MainFloorArea[];

export const FRIDGE_LABELS = {
  emptied: /^Emptied out/,
  full: /^Full/,
} as const;

export type Journey = {
  service?: keyof typeof SERVICE_LABELS;
  size?: "small" | "large";
  bedrooms?: number;
  bathrooms?: number;
  /**
   * The main floor areas to clean: the whole floor when left out, nothing
   * ("Skip main floor") when empty, and no card touched when null.
   */
  mainFloor?: readonly MainFloorArea[] | null;
  windows?: number;
  pets?: keyof typeof PET_LABELS;
  extras?: (keyof typeof EXTRA_LABELS)[];
  /** A task the form does not list, and the work minutes it needs. */
  customService?: { description: string; minutes: number };
  /** Whether the customer empties the fridge first; no fridge when left out. */
  fridge?: keyof typeof FRIDGE_LABELS;
  furniture?: Partial<
    Record<"oneSeater" | "twoSeater" | "threeSeater" | "chair", number>
  >;
  blinds?: number;
  bedsheets?: number;
  staircases?: number;
  date?: string;
  /** How often the customer wants the visit; one time when left out. */
  frequency?: keyof typeof FREQUENCY_LABELS;
  city?: City;
  parking?: string;
  access?: string;
  notes?: string;
  who?: ReturnType<typeof customer>;
};

/** What the pricing rules say this journey costs. A consistency check: the unit tests pin the rules themselves. */
export function expectedPrice(journey: Journey) {
  return calculateBookingPrice({
    serviceType: journey.service ?? "regular",
    squareFootage: journey.size === "large" ? 1200 : 1199,
    bedrooms: journey.bedrooms ?? 2,
    bathrooms: journey.bathrooms ?? 1,
    mainFloor:
      journey.mainFloor === null ? [] : (journey.mainFloor ?? WHOLE_FLOOR),
    windows: journey.windows ?? 0,
    petHairLevel: journey.pets ?? "none",
    hasBasement: !!journey.extras?.includes("basement"),
    hasLaundryRoom: !!journey.extras?.includes("laundry"),
    fridge: journey.fridge ?? "none",
    customServiceDescription: journey.customService?.description ?? "",
    customServiceMinutes: journey.customService?.minutes ?? 0,
    cleanOven: !!journey.extras?.includes("oven"),
    blindsWindows: journey.blinds ?? 0,
    bedsheetChanges: journey.bedsheets ?? 0,
    staircases: journey.staircases ?? 0,
    furnitureCleaning: {
      oneSeater: 0,
      twoSeater: 0,
      threeSeater: 0,
      chair: 0,
      ...journey.furniture,
    },
    city: journey.city ?? "calgary",
  } as unknown as BookingDetails);
}

type Scope = Page | Locator;

/** Taps one button of a radio group, found by the group's legend. */
export async function choose(
  scope: Scope,
  group: string,
  option: string | RegExp
) {
  await scope
    .getByRole("group", { name: group, exact: true })
    .locator("label")
    .filter({ hasText: option })
    .click();
}

/** The bedrooms and bathrooms counters sit in the form itself. */
export async function setRooms(page: Page, label: string, target: number) {
  const count = page.getByLabel(`${label} count`);
  for (let guard = 0; guard < 60; guard++) {
    const current = Number((await count.textContent())?.trim());
    if (current === target) return;
    await page
      .getByRole("button", {
        name: `${current < target ? "Increase" : "Decrease"} ${label}`,
      })
      .click();
  }
  throw new Error(`Could not set ${label} to ${target}`);
}

/** The Main floor block: the whole floor, nothing, or just the areas given. */
export async function pickMainFloor(
  page: Page,
  areas: readonly MainFloorArea[]
) {
  if (areas.length === 0) {
    await choose(page, "Main floor", /^Skip main floor/);
    return;
  }
  if (WHOLE_FLOOR.every((area) => areas.includes(area))) {
    await choose(page, "Main floor", /^Whole main floor/);
    return;
  }
  await choose(page, "Main floor", /^Pick areas/);
  // Picking areas starts with every tile ticked.
  for (const area of WHOLE_FLOOR) {
    if (!areas.includes(area)) await mainFloorTile(page, area).click();
  }
}

export const mainFloorTile = (page: Page, area: MainFloorArea) =>
  page
    .getByRole("group", { name: "Main floor areas", exact: true })
    .locator("label")
    .filter({ hasText: new RegExp(`^${MAIN_FLOOR_LABELS[area]}$`) });

/** The custom service starts as one dashed row; tapping it opens the fields. */
export async function openCustomService(dialog: Locator) {
  await dialog.getByRole("button", { name: /Add a custom service/ }).click();
  await expect(dialog.getByLabel(/^Describe the task/)).toBeVisible();
}

/** The custom service time moves in 15-minute steps and shows as "1 h 30 min". */
export async function setCustomServiceTime(dialog: Locator, minutes: number) {
  const plus = dialog.getByRole("button", { name: "Increase Time needed" });
  for (let step = 0; step < minutes / 15; step++) await plus.click();
}

/** The counters in the "Anything extra?" dialog. */
async function setStepper(dialog: Locator, label: string, target: number) {
  // Furniture counters carry their price after the name: "1-Seater · $60".
  const row = dialog.getByRole("group", {
    name: new RegExp(`^${label}( · |$)`),
  });
  const value = row.locator("output");
  for (let guard = 0; guard < 60; guard++) {
    const current = Number((await value.textContent())?.trim());
    if (current === target) return;
    await row
      .getByRole("button", {
        name: new RegExp(`^${current < target ? "Increase" : "Decrease"} `),
      })
      .click();
  }
  throw new Error(`Could not set ${label} to ${target}`);
}

/** Pages the calendar forward until the given day is shown, and returns its button. */
export async function showDate(page: Page, date: string) {
  if (!(await page.locator("td[data-day]").count())) {
    await choose(page, "Day", /Choose a date/);
  }
  const cell = page.locator(`td[data-day="${date}"] button`);
  for (let i = 0; i < 4 && !(await cell.count()); i++) {
    await page.getByRole("button", { name: /next month/i }).click();
  }
  return cell;
}

export async function pickDate(page: Page, date: string) {
  await (await showDate(page, date)).click();
}

/** The form streams in behind a skeleton; wait for it to be hydrated before interacting. */
export async function openBookingForm(page: Page) {
  // Vercel's analytics scripts do not exist off Vercel
  await page.route("**/_vercel/**", (route) => route.abort());
  await page.goto("/book-service", { waitUntil: "networkidle" });
  await expect(page.locator("[data-booking-flow]")).toBeVisible();
}

export async function openExtras(page: Page) {
  await page.getByRole("button", { name: /Anything extra\?/ }).click();
  const dialog = page.getByRole("dialog", { name: "Anything extra?" });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function openNotes(page: Page) {
  await page.getByRole("button", { name: /Anything we should know\?/ }).click();
  const dialog = page.getByRole("dialog", { name: "Anything we should know?" });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function closeDialog(dialog: Locator) {
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toBeHidden();
}

export async function fillBooking(page: Page, journey: Journey = {}) {
  const who = journey.who ?? customer();
  await openBookingForm(page);

  await choose(
    page,
    "Type of cleaning",
    SERVICE_LABELS[journey.service ?? "regular"]
  );
  await choose(
    page,
    "Home size",
    journey.size === "large" ? /^1,200 sq ft or more/ : /^Under 1,200 sq ft/
  );
  await setRooms(page, "Bedrooms", journey.bedrooms ?? 2);
  await setRooms(page, "Bathrooms", journey.bathrooms ?? 1);
  if (journey.mainFloor !== null) {
    await pickMainFloor(page, journey.mainFloor ?? WHOLE_FLOOR);
  }
  if (journey.city) {
    await page
      .getByLabel(/^City/)
      .selectOption({ label: CITY_LABELS[journey.city] });
  }

  const hasExtras =
    journey.windows ||
    journey.pets ||
    journey.extras?.length ||
    journey.fridge ||
    journey.customService ||
    journey.furniture ||
    journey.blinds ||
    journey.bedsheets ||
    journey.staircases;
  if (hasExtras) {
    const dialog = await openExtras(page);
    if (journey.pets)
      await choose(dialog, "Pet hair", PET_LABELS[journey.pets]);
    for (const extra of journey.extras ?? []) {
      await dialog
        .locator("label")
        .filter({ hasText: EXTRA_LABELS[extra] })
        .click();
    }
    if (journey.fridge) {
      await dialog
        .locator("label")
        .filter({ hasText: /^Fridge$/ })
        .click();
      await choose(
        dialog,
        "How full is the fridge?",
        FRIDGE_LABELS[journey.fridge]
      );
    }
    if (journey.customService) {
      await openCustomService(dialog);
      await dialog
        .getByLabel(/^Describe the task/)
        .fill(journey.customService.description);
      await setCustomServiceTime(dialog, journey.customService.minutes);
    }
    const furnitureLabels = {
      oneSeater: "1-Seater",
      twoSeater: "2-Seater",
      threeSeater: "3-Seater",
      chair: "Chair",
    } as const;
    for (const [key, n] of Object.entries(journey.furniture ?? {})) {
      await setStepper(
        dialog,
        furnitureLabels[key as keyof typeof furnitureLabels],
        n
      );
    }
    if (journey.windows)
      await setStepper(dialog, "Interior windows", journey.windows);
    if (journey.blinds)
      await setStepper(dialog, "Blinds/Curtains", journey.blinds);
    if (journey.bedsheets)
      await setStepper(dialog, "Bedsheet Changes", journey.bedsheets);
    if (journey.staircases)
      await setStepper(dialog, "Staircases", journey.staircases);
    await closeDialog(dialog);
  }

  await pickDate(page, journey.date ?? openDate());
  if (journey.frequency) {
    await choose(
      page,
      "Repeat this visit",
      FREQUENCY_LABELS[journey.frequency]
    );
  }

  await page.getByLabel("Your name *").fill(who.name);
  await page.getByLabel("Email *").fill(who.email);
  await page.getByLabel("Phone *").fill(who.phone);
  await page.getByLabel(/^Street address/).fill(who.address);

  if (journey.parking || journey.access || journey.notes) {
    const dialog = await openNotes(page);
    if (journey.parking)
      await dialog.getByLabel(/^Parking/).fill(journey.parking);
    if (journey.access) await dialog.getByLabel(/^Access/).fill(journey.access);
    if (journey.notes)
      await dialog.getByLabel(/^Allergies/).fill(journey.notes);
    await closeDialog(dialog);
  }
  return who;
}

/** Whichever send button is on screen: under the form on desktop, in the bar on a phone. */
export const sendButton = (page: Page) =>
  page
    .getByRole("button", { name: /Send my booking request/ })
    .filter({ visible: true })
    .first();

export async function submitBooking(page: Page) {
  await sendButton(page).click();
}

export const storedBookings = async () =>
  (await db().from("bookings").select("*").order("created_at")).data ?? [];

export const dollars = formatCents;

let seeded = 0;
/** A booking straight in the database, for tests that start after the booking was made. */
export async function seedBooking(overrides: Record<string, unknown> = {}) {
  seeded += 1;
  const { data, error } = await db()
    .from("bookings")
    .insert({
      booking_date: openDate(),
      status: "active",
      cancellation_token: `seed${String(seeded).padStart(4, "0")}${"x".repeat(24)}`,
      service_type: "regular",
      square_footage: 1199,
      bedrooms: 2,
      bathrooms: 1,
      main_floor: [],
      pet_hair_level: "none",
      customer_name: "Seeded Customer",
      customer_email: `seed${seeded}@example.com`,
      customer_phone: `403555${String(3000 + seeded)}`,
      customer_address: "1 Seed St",
      city: "calgary",
      estimated_subtotal_cents: 18000,
      travel_fee_cents: 0,
      gst_cents: 900,
      estimated_total_cents: 18900,
      billable_hours: 2,
      confirmation_sent_at: new Date().toISOString(),
      admin_notified_at: new Date().toISOString(),
      ...overrides,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Record<string, any>;
}

export async function adminLogin(
  page: Page,
  password = process.env.ADMIN_PASSWORD!,
  { waitForDashboard = true } = {}
) {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(process.env.ADMIN_USERNAME!);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  // A correct password lands on the dashboard; wait so the next step starts signed in.
  if (waitForDashboard && password === process.env.ADMIN_PASSWORD) {
    await page.waitForURL(/\/admin\/dashboard/);
  }
}

/** The last day the calendar lets a customer book. */
export function lastBookableDate(): string {
  let date = addDays(businessDate(), 100);
  while (!isBookableDate(date)) date = addDays(date, -1);
  return date;
}

/** The first Saturday that is bookable. */
export function nextSaturday(): string {
  let date = addDays(businessDate(), 2);
  while (new Date(`${date}T00:00:00Z`).getUTCDay() !== 6)
    date = addDays(date, 1);
  return date;
}
