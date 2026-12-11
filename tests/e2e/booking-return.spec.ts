import { expect, test, type Page } from "@playwright/test";
import { formatDate, nextAvailableDate } from "@/lib/business-calendar";
import {
  choose,
  fillBooking,
  openDate,
  resetWorld,
  sendButton,
  storedBookings,
  submitBooking,
} from "./support/helpers";

// E2E-20: after a booking is sent, coming back to the form starts a new one.
// The form must not keep the old choices, nor the "Sending..." state, and it
// must not offer the day that was just booked.

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const estimate = (page: Page) =>
  page.locator("aside[aria-label='Your estimate']");
const nextCard = (page: Page) =>
  page
    .getByRole("group", { name: "Day", exact: true })
    .locator("label")
    .filter({ hasText: "Next available day" });

async function expectFreshForm(page: Page, bookedDay: string) {
  await expect(page.locator("[data-booking-flow]")).toBeVisible();
  await expect(sendButton(page)).toBeEnabled();
  await expect(sendButton(page)).not.toContainText("Sending");

  await expect(
    page
      .getByRole("group", { name: "Type of cleaning", exact: true })
      .getByLabel(/^Regular cleaning/)
  ).toBeChecked();
  await expect(
    page
      .getByRole("group", { name: "Home size", exact: true })
      .getByLabel(/^Under 1,200/)
  ).toBeChecked();
  await expect(page.getByLabel("Bedrooms count")).toHaveText("2");
  await expect(page.getByLabel("Bathrooms count")).toHaveText("1");
  for (const name of [/^Whole main floor/, /^Pick areas/, /^Skip main floor/]) {
    await expect(
      page
        .getByRole("group", { name: "Main floor", exact: true })
        .getByLabel(name)
    ).not.toBeChecked();
  }
  await expect(estimate(page)).toContainText("$180.00");

  await expect(page.getByLabel("Your name *")).toHaveValue("");
  await expect(page.getByLabel("Email *")).toHaveValue("");
  await expect(page.getByLabel("Phone *")).toHaveValue("");
  await expect(page.getByLabel(/^Street address/)).toHaveValue("");

  // The day that was just booked is no longer offered.
  await expect(nextCard(page).getByRole("radio")).toBeChecked();
  await expect(nextCard(page)).not.toContainText(
    formatDate(bookedDay, "dayShort")
  );
}

const bookSomethingUnusual = async (page: Page) => {
  const booked = nextAvailableDate([])!;
  await fillBooking(page, {
    service: "deep-clean",
    size: "large",
    bedrooms: 0,
    bathrooms: 3,
    mainFloor: [],
    frequency: "weekly",
    notes: "Two cats",
    date: booked,
  });
  await submitBooking(page);
  await expect(page).toHaveURL(/thank-you/);
  expect(await storedBookings()).toHaveLength(1);
  return booked;
};

test.describe("E2E-20 coming back to the form after a booking", () => {
  test("the Back button shows a new, default form", async ({ page }) => {
    const booked = await bookSomethingUnusual(page);
    await page.goBack();
    await expect(page).toHaveURL(/book-service/);
    await expectFreshForm(page, booked);
  });

  test("the Book link in the header shows a new, default form", async ({
    page,
  }) => {
    const booked = await bookSomethingUnusual(page);
    await page.getByRole("link", { name: "Book", exact: true }).first().click();
    await expect(page).toHaveURL(/book-service/);
    await expectFreshForm(page, booked);
  });

  test("a second booking can be made straight away", async ({ page }) => {
    await bookSomethingUnusual(page);
    await page.goBack();
    await choose(page, "Main floor", /^Whole main floor/);
    await expect(estimate(page)).not.toContainText("$180.00");
    // The first booking took the first open day, so the second needs another.
    await fillBooking(page, { date: openDate(3) });
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect(await storedBookings()).toHaveLength(2);
  });
});
