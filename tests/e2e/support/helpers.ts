import "./env";
import { expect, type Locator, type Page } from "@playwright/test";
import { addDays, businessDate } from "@/lib/business-calendar";
import { estimate, formatCents } from "@/lib/estimate";
import { CITY_LABELS } from "@/lib/pricing-config";
import type { BookingDetails, City } from "@/types/booking";
import { getTestDb, truncateAll } from "../../setup/db";
import { outbox } from "./fake-resend-server";

export { outbox };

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

const PET_LABELS = { none: "No pets", light: "Light" } as const;

export type Journey = {
  pets?: keyof typeof PET_LABELS;
  date?: string;
  city?: City;
  who?: ReturnType<typeof customer>;
};

/** What the pricing rules say this journey costs. A consistency check: the unit tests pin the rules themselves. */
export function expectedPrice(journey: Journey) {
  return estimate({
    serviceType: "regular",
    squareFootage: 1199,
    bedrooms: 2,
    bathrooms: 1,
    mainFloor: [
      "kitchen",
      "living-room",
      "dining-room",
      "pantry",
      "entrance-hallways",
    ],
    windows: 0,
    petHairLevel: journey.pets ?? "none",
    fridge: "none",
    customServiceDescription: "",
    customServiceMinutes: 0,
    blindsWindows: 0,
    bedsheetChanges: 0,
    staircases: 0,
    furnitureCleaning: { oneSeater: 0, twoSeater: 0, threeSeater: 0, chair: 0 },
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
    .getByRole("radio")
    .filter({ hasText: option })
    .click();
}

/** The bedrooms and bathrooms counters sit in the form itself. */
async function setRooms(page: Page, label: string, target: number) {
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

/** The form is on screen at once. Wait until the next available day has loaded. */
export async function openBookingForm(page: Page) {
  // Vercel's analytics scripts do not exist off Vercel
  await page.route("**/_vercel/**", (route) => route.abort());
  await page.goto("/book-service", { waitUntil: "networkidle" });
  await expect(page.locator("[data-booking-flow]")).toBeVisible();
  await expect(page.getByText("Loading available days")).toHaveCount(0);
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

export async function fillBooking(page: Page, journey: Journey = {}) {
  const who = journey.who ?? customer();
  await openBookingForm(page);

  await choose(page, "Type of cleaning", "Regular");
  await choose(page, "Home size", /^Under 1,200 sq ft/);
  await setRooms(page, "Bedrooms", 2);
  await setRooms(page, "Bathrooms", 1);
  await choose(page, "Main floor", /^Whole main floor/);
  if (journey.city) {
    await page.getByRole("combobox", { name: "City" }).click();
    await page
      .getByRole("option", { name: CITY_LABELS[journey.city], exact: true })
      .click();
  }
  if (journey.pets) {
    const dialog = await openExtras(page);
    await choose(dialog, "Pet hair", PET_LABELS[journey.pets]);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();
  }

  await choose(page, "Day", /Choose a date/);
  await page
    .locator(`td[data-day="${journey.date ?? openDate()}"] button`)
    .click();

  await page.getByLabel("Your name *").fill(who.name);
  await page.getByLabel("Email *").fill(who.email);
  await page.getByLabel("Phone *").fill(who.phone);
  await page.getByLabel(/^Street address/).fill(who.address);
  return who;
}

export async function submitBooking(page: Page) {
  await page
    .getByRole("button", { name: /Send my booking request/ })
    .filter({ visible: true })
    .first()
    .click();
}

export const storedBookings = async () =>
  (await getTestDb().from("bookings").select("*").order("created_at")).data ??
  [];

export const dollars = formatCents;

export async function adminLogin(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(process.env.ADMIN_USERNAME!);
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  await page.waitForURL(/\/admin\/dashboard/);
}
