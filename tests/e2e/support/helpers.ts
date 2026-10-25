import "./env";
import { expect, type Page } from "@playwright/test";
import { addDays, businessDate, isBookableDate } from "@/lib/booking-utils";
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
  regular: "Regular cleaning (home or condo)",
  "deep-clean": "Deep cleaning",
  "move-in-out": "Move-in / move-out",
  airbnb: "Airbnb / short-term rental turnover",
} as const;

const PET_LABELS = {
  none: "No pets",
  light: "Light pet hair",
  moderate: "Moderate pet hair",
  heavy: "Heavy pet hair",
} as const;

const EXTRA_LABELS = {
  basement: "Basement",
  laundry: "Laundry Room",
  fridge: "Refrigerator (deep clean)",
  oven: "Oven (deep clean)",
} as const;

const FREQUENCY = {
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  monthly: "Monthly",
} as const;

export type Journey = {
  service?: keyof typeof SERVICE_LABELS;
  size?: "small" | "large";
  bedrooms?: number;
  bathrooms?: number;
  kitchens?: number;
  windows?: number;
  pets?: keyof typeof PET_LABELS;
  extras?: (keyof typeof EXTRA_LABELS)[];
  furniture?: Partial<
    Record<"oneSeater" | "twoSeater" | "threeSeater" | "chair", number>
  >;
  blinds?: number;
  bedsheets?: number;
  staircases?: number;
  date?: string;
  frequency?: keyof typeof FREQUENCY;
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
    kitchens: journey.kitchens ?? 1,
    windows: journey.windows ?? 0,
    petHairLevel: journey.pets ?? "none",
    hasBasement: !!journey.extras?.includes("basement"),
    hasLaundryRoom: !!journey.extras?.includes("laundry"),
    cleanFridge: !!journey.extras?.includes("fridge"),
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

/** The Property Layout step needs at least one room before it lets the customer continue. */
export async function addOneRoom(page: Page) {
  await setStepper(page, "Bedrooms", 1);
}

async function setStepper(page: Page, label: string, target: number) {
  const row = page
    .locator("label", { hasText: label })
    .first()
    .locator("xpath=..");
  const value = row.locator("div.min-w-10, div.sm\\:min-w-16").first();
  for (let guard = 0; guard < 60; guard++) {
    const current = Number((await value.textContent())?.trim());
    if (current === target) return;
    await row
      .getByRole("button", { name: current < target ? "Increase" : "Decrease" })
      .click();
  }
  throw new Error(`Could not set ${label} to ${target}`);
}

/** Pages the calendar forward until the given day is shown, and returns its button. */
export async function showDate(page: Page, date: string) {
  const cell = page.locator(`td[data-day="${date}"] button`);
  for (let i = 0; i < 4 && !(await cell.count()); i++) {
    await page.getByRole("button", { name: /next month/i }).click();
  }
  return cell;
}

export async function pickDate(page: Page, date: string) {
  await (await showDate(page, date)).click();
}

/** The wizard streams in behind a skeleton; wait for it to be hydrated before interacting. */
export async function openBookingWizard(page: Page) {
  await page.goto("/book-service", { waitUntil: "networkidle" });
  await expect(page.locator("[data-booking-flow]")).toBeVisible();
}

export async function fillBooking(page: Page, journey: Journey = {}) {
  const who = journey.who ?? customer();
  await openBookingWizard(page);

  await page
    .getByLabel("Service Type *")
    .selectOption({ label: SERVICE_LABELS[journey.service ?? "regular"] });
  await page.getByLabel("Home Size *").selectOption({
    label:
      journey.size === "large" ? "1,200 sq ft or more" : "Under 1,200 sq ft",
  });
  await setStepper(page, "Bedrooms", journey.bedrooms ?? 2);
  await setStepper(page, "Bathrooms", journey.bathrooms ?? 1);
  await setStepper(page, "Kitchens", journey.kitchens ?? 1);
  if (journey.windows)
    await setStepper(page, "Interior windows", journey.windows);
  if (journey.pets) {
    await page
      .getByLabel("Pet Hair Level *")
      .selectOption({ label: PET_LABELS[journey.pets] });
  }
  await page.getByRole("button", { name: "Continue" }).first().click();

  for (const extra of journey.extras ?? []) {
    await page.getByLabel(EXTRA_LABELS[extra]).check();
  }
  const furnitureLabels = {
    oneSeater: "1-Seater",
    twoSeater: "2-Seater",
    threeSeater: "3-Seater",
    chair: "Chair",
  } as const;
  for (const [key, n] of Object.entries(journey.furniture ?? {})) {
    await setStepper(
      page,
      furnitureLabels[key as keyof typeof furnitureLabels],
      n
    );
  }
  if (journey.blinds) await setStepper(page, "Blinds/Curtains", journey.blinds);
  if (journey.bedsheets)
    await setStepper(page, "Bedsheet Changes", journey.bedsheets);
  if (journey.staircases)
    await setStepper(page, "Staircases", journey.staircases);
  await page.getByRole("button", { name: "Continue" }).first().click();

  await pickDate(page, journey.date ?? openDate());
  if (journey.frequency) {
    await page.getByText(FREQUENCY[journey.frequency], { exact: true }).click();
  }
  await page.getByRole("button", { name: "Continue" }).first().click();

  await page.getByLabel("Full name *").fill(who.name);
  await page.getByLabel("Email *").fill(who.email);
  await page.getByLabel("Phone *").fill(who.phone);
  if (journey.city) {
    await page
      .getByLabel("City *")
      .selectOption({ label: CITY_LABELS[journey.city] });
  }
  await page.getByLabel("Property address *").fill(who.address);
  if (journey.parking) await page.getByLabel(/^Parking/).fill(journey.parking);
  if (journey.access) await page.getByLabel(/^Access/).fill(journey.access);
  if (journey.notes) await page.getByLabel(/^Allergies/).fill(journey.notes);
  await page.getByRole("button", { name: "Continue" }).first().click();

  await expect(
    page.getByRole("heading", { name: /one last look/i })
  ).toBeVisible();
  return who;
}

/** Taps the terms label, as a customer would (works under the phone's fixed bottom bar too). */
export async function acceptTerms(page: Page) {
  const box = page.getByLabel(/I agree to the/);
  if (await box.isChecked()) return;
  await page
    .locator("label")
    .filter({ hasText: /I agree to the/ })
    .click({ position: { x: 14, y: 14 } });
  await expect(box).toBeChecked();
}

export async function submitBooking(page: Page) {
  await acceptTerms(page);
  await page
    .getByRole("button", { name: /Send my booking request/ })
    .first()
    .click();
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
      kitchens: 1,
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
