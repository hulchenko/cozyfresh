import { expect, test } from "@playwright/test";
import { BIG } from "../helpers/fixtures";
import {
  dollars,
  expectedPrice,
  fillBooking,
  openBookingWizard,
  resetWorld,
  type Journey,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

// The big example from the design review: 790 minutes of work, billed as 6 h 45 min.
const journey: Journey = {
  bedrooms: 1,
  bathrooms: 3,
  kitchens: 2,
  windows: 4,
  extras: ["laundry", "basement", "fridge", "oven"],
  staircases: 7,
  blinds: 5,
  bedsheets: 6,
  furniture: { oneSeater: 1, twoSeater: 2, threeSeater: 3, chair: 4 },
  pets: "light",
  city: "airdrie",
};

test("E2E-15 the estimate card explains the price without per-item minutes", async ({
  page,
}) => {
  expect(BIG.city).toBe("airdrie"); // the unit tests and this journey describe the same booking
  const price = expectedPrice(journey);
  await fillBooking(page, journey);

  const card = page.locator("aside[aria-label='Your estimate']");
  await expect(card).toContainText(dollars(price.subtotalCents));
  await expect(card).toContainText("$1,427.50");
  await expect(card).toContainText("+ GST");
  await expect(card).toContainText("About 6 h 45 min with 2 cleaners");

  await expect(card.getByText("What we'll clean")).toBeVisible();
  await expect(card.getByText("What you pay")).toBeVisible();
  for (const chip of [
    "1 bedroom",
    "3 bathrooms",
    "2 kitchens",
    "Laundry room",
    "7 staircases",
    "Blinds · 5 windows",
    "6 bedsheet changes",
  ]) {
    await expect(card.getByText(chip, { exact: true })).toBeVisible();
  }
  for (const [label, amount] of [
    ["Cleaning", "$607.50"],
    ["Upholstery", "$750.00"],
    ["Pet hair", "$20.00"],
    ["Travel fee", "$50.00"],
  ]) {
    await expect(
      card
        .locator("div")
        .filter({ hasText: new RegExp(`^${label}`) })
        .filter({ hasText: amount })
        .first()
    ).toBeVisible();
  }
  await expect(
    card.getByText("1 × 1-seater · 2 × 2-seater · 3 × 3-seater · 4 × chairs")
  ).toBeVisible();

  // Nothing but the headline time and the cleaning line talks about minutes.
  const text = (await card.innerText()).replace(/about [^\n]*/gi, "");
  expect(text).not.toMatch(/\b\d+ min\b/);
});

test("E2E-15 the working is one tap away and adds up", async ({ page }) => {
  await fillBooking(page, journey);
  const card = page.locator("aside[aria-label='Your estimate']");
  await expect(card.getByText("13 h 10 min")).toBeHidden();
  await card.getByText("How is the time worked out?").click();
  await expect(card.getByText("13 h 10 min")).toBeVisible();
  await expect(card.getByText("6 h 35 min")).toBeVisible();
  await expect(card.locator("details")).toContainText("$607.50");
});

test("E2E-15 a small clean says it is at the two-hour minimum", async ({
  page,
}) => {
  await fillBooking(page, {});
  const card = page.locator("aside[aria-label='Your estimate']");
  await expect(card).toContainText("$180.00");
  await expect(card).toContainText("(minimum)");
  await expect(card).not.toContainText("Upholstery");
  await expect(card).not.toContainText("Travel fee");
  await card.getByText("How is the time worked out?").click();
  await expect(card.locator("details")).toContainText("Our minimum is 2 h");
});

test("E2E-15 the estimate updates as the customer changes the booking", async ({
  page,
}) => {
  await openBookingWizard(page);
  const card = page.locator("aside[aria-label='Your estimate']");
  await page
    .getByLabel("Service Type *")
    .selectOption({ label: "Deep cleaning" });
  await page
    .getByLabel("Home Size *")
    .selectOption({ label: "1,200 sq ft or more" });
  const before = await card.innerText();
  await page
    .getByLabel("Pet Hair Level *")
    .selectOption({ label: "Heavy pet hair" });
  await expect(card).toContainText("Pet hair");
  await expect(card).toContainText("Heavy");
  expect(await card.innerText()).not.toBe(before);
});
