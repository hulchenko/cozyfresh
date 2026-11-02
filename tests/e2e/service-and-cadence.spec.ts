import { expect, test } from "@playwright/test";
import {
  FREQUENCY_LABELS,
  choose,
  fillBooking,
  openBookingForm,
  openDate,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
} from "./support/helpers";

// E2E-12 / E2E-13: the two cleaning types, and the repeat choice that tells
// the cleaner whether this customer wants regular visits.

test.beforeEach(resetWorld);

const typeGroup = (page: import("@playwright/test").Page) =>
  page.getByRole("group", { name: "Type of cleaning", exact: true });
const repeatGroup = (page: import("@playwright/test").Page) =>
  page.getByRole("group", { name: "Repeat this visit", exact: true });

test.describe("E2E-12 type of cleaning", () => {
  test("offers only Regular cleaning and Deep clean", async ({ page }) => {
    await openBookingForm(page);
    const cards = typeGroup(page).locator("label");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText("Regular cleaning");
    await expect(cards.nth(1)).toContainText("Deep clean");
    await expect(typeGroup(page).getByRole("radio").first()).toBeChecked();
  });

  test("each card says when to pick it", async ({ page }) => {
    await openBookingForm(page);
    const [regular, deep] = await typeGroup(page).locator("label").all();
    for (const text of ["weekly", "bi-weekly", "monthly", "airbnb turnover"]) {
      await expect(regular).toContainText(text, { ignoreCase: true });
    }
    for (const text of [
      "first-time",
      "not cleaned in a while",
      "move-in/out",
      "seasonal reset",
      "big event",
    ]) {
      await expect(deep).toContainText(text, { ignoreCase: true });
    }
  });

  test("the cards sit side by side on a wide screen", async ({ page }) => {
    await openBookingForm(page);
    const [a, b] = await Promise.all(
      [0, 1].map((i) => typeGroup(page).locator("label").nth(i).boundingBox())
    );
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
    expect(b!.x).toBeGreaterThan(a!.x + a!.width - 1);
  });

  for (const service of ["regular", "deep-clean"] as const) {
    test(`a ${service} booking is stored with its type`, async ({ page }) => {
      await fillBooking(page, { service });
      await submitBooking(page);
      await expect(page).toHaveURL(/thank-you/);
      expect((await storedBookings())[0].service_type).toBe(service);
    });
  }
});

test.describe("E2E-13 repeat visits", () => {
  test("offers four choices in order, with one time selected", async ({
    page,
  }) => {
    await openBookingForm(page);
    const options = repeatGroup(page).locator("label");
    await expect(options).toHaveText(Object.values(FREQUENCY_LABELS));
    await expect(
      options.filter({ hasText: "Just this once" }).getByRole("radio")
    ).toBeChecked();
  });

  test("is shown for a deep clean too", async ({ page }) => {
    await openBookingForm(page);
    await choose(page, "Type of cleaning", "Deep clean");
    await expect(repeatGroup(page)).toBeVisible();
    await choose(page, "Repeat this visit", "Monthly");
    await expect(
      repeatGroup(page).locator("label").filter({ hasText: "Monthly" })
    ).toHaveClass(/bg-tint/);
  });

  test("a divider separates it from the contact details", async ({ page }) => {
    await openBookingForm(page);
    const group = await repeatGroup(page).boundingBox();
    const divider = await page
      .locator("[data-booking-flow] hr")
      .first()
      .boundingBox();
    const name = await page.getByLabel("Your name *").boundingBox();
    expect(divider!.y).toBeGreaterThan(group!.y + group!.height);
    expect(divider!.y).toBeLessThan(name!.y);
  });

  for (const [service, frequency, spoken] of [
    ["regular", "weekly", "weekly"],
    ["deep-clean", "biweekly", "every 2 weeks"],
    ["deep-clean", "monthly", "monthly"],
  ] as const) {
    test(`a ${service} booking that repeats ${spoken} is stored and told to the cleaner`, async ({
      page,
    }) => {
      const who = await fillBooking(page, {
        service,
        frequency,
        notes: "Gate code 1234",
      });
      await submitBooking(page);
      await expect(page).toHaveURL(/thank-you/);
      await expect(
        page.getByText(new RegExp(`regular visits \\(${spoken}\\)`)).first()
      ).toBeVisible();

      const [booking] = await storedBookings();
      expect(booking.service_type).toBe(service);
      expect(booking.frequency).toBe(frequency);

      const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
      // Both emails give it as the Repeat row of the Visit group, in bold.
      const label = FREQUENCY_LABELS[frequency];
      const [customerEmail] = await outbox.to(who.email);
      for (const email of [cleaner, customerEmail]) {
        expect(email.html).toMatch(
          new RegExp(`Repeat<[\\s\\S]*?<strong[^>]*>${label}</strong>`, "i")
        );
        expect(email.html.match(new RegExp(spoken, "gi"))).toHaveLength(1);
        expect(email.html).not.toContain("Just this once");
        expect(email.html).not.toContain("Would like regular visits");
      }
    });
  }

  test("a one-time booking is stored as one-time and the cleaner is told it is a single visit", async ({
    page,
  }) => {
    await fillBooking(page, { date: openDate() });
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect((await storedBookings())[0].frequency).toBe("one-time");
    const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
    expect(cleaner.html).toContain("Just this once");
    expect(cleaner.html).not.toContain("Every 2 weeks");
  });
});
