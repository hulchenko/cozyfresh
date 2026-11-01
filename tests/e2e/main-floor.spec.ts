import { expect, test, type Page } from "@playwright/test";
import {
  MAIN_FLOOR_LABELS,
  WHOLE_FLOOR,
  choose,
  dollars,
  expectedPrice,
  fillBooking,
  mainFloorTile,
  openBookingForm,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
  type MainFloorArea,
} from "./support/helpers";

// E2E-18: the Main floor block. Nothing is chosen at first, the form cannot be
// sent until one of three cards is, and an area is priced only once picked.

test.beforeEach(resetWorld);

const estimate = (page: Page) =>
  page.locator("aside[aria-label='Your estimate']");
const block = (page: Page) =>
  page.getByRole("group", { name: "Main floor", exact: true });
const areas = (page: Page) =>
  page.getByRole("group", { name: "Main floor areas", exact: true });
const card = (page: Page, name: RegExp) => block(page).getByLabel(name);
const CHOICE_ERROR = "Please choose an option for the main floor";

test.describe("E2E-18 the main floor block", () => {
  test("it starts with nothing chosen, a Required tag and no main floor in the estimate", async ({
    page,
  }) => {
    await openBookingForm(page);
    await expect(card(page, /^Whole main floor/)).not.toBeChecked();
    await expect(card(page, /^Pick areas/)).not.toBeChecked();
    await expect(card(page, /^Skip main floor/)).not.toBeChecked();
    await expect(page.getByText("Required", { exact: true })).toBeVisible();
    await expect(areas(page)).toBeHidden();
    await expect(page.getByLabel("Kitchens count")).toHaveCount(0);
    await expect(page.getByLabel("Bedrooms count")).toHaveText("2");
    await expect(page.getByLabel("Bathrooms count")).toHaveText("1");

    await expect(estimate(page)).toContainText("$180.00");
    await expect(estimate(page)).not.toContainText("Main floor");
  });

  test("the cards read as designed", async ({ page }) => {
    await openBookingForm(page);
    await expect(block(page)).toContainText("Whole main floor");
    await expect(block(page)).toContainText(
      "Kitchen, living room, dining room, pantry, entrance and hallways"
    );
    await expect(block(page)).toContainText("Pick areas");
    await expect(block(page)).toContainText("Only the areas you need");
    await expect(block(page)).toContainText("Skip main floor");
    await expect(block(page)).toContainText("Not included in this visit");
  });

  test("choosing a card removes the Required tag", async ({ page }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Skip main floor/);
    await expect(page.getByText("Required", { exact: true })).toBeHidden();
  });

  test("sending without a choice is blocked, says why under the block and scrolls to it", async ({
    page,
  }) => {
    await fillBooking(page, { mainFloor: null });
    await submitBooking(page);

    const message = page.getByText(CHOICE_ERROR);
    await expect(message).toBeVisible();
    await expect(message).toBeInViewport();
    await expect(page).toHaveURL(/book-service/);
    expect(await storedBookings()).toHaveLength(0);

    await choose(page, "Main floor", /^Skip main floor/);
    await expect(message).toBeHidden();
  });

  test("'Skip main floor' sends, prices the rooms only and says nothing about a main floor", async ({
    page,
  }) => {
    const who = await fillBooking(page, { mainFloor: [] });
    await expect(estimate(page)).toContainText("$180.00");
    await expect(estimate(page)).not.toContainText("Main floor");
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);

    const [booking] = await storedBookings();
    expect(booking.main_floor).toEqual([]);
    expect(booking.estimated_subtotal_cents).toBe(18000);
    const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
    const [customer] = await outbox.to(who.email);
    for (const email of [cleaner, customer]) {
      expect(email.html).not.toMatch(/main floor/i);
    }
  });

  test("the whole floor adds its line and its price", async ({ page }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Whole main floor/);
    await expect(estimate(page)).toContainText(
      dollars(expectedPrice({}).subtotalCents)
    );
    await expect(estimate(page)).toContainText("$292.50");
    await expect(
      estimate(page).getByText("Main floor: All areas")
    ).toBeVisible();
    await expect(areas(page)).toBeHidden();
  });

  test("'Pick areas' starts with every tile ticked", async ({ page }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Pick areas/);
    await expect(areas(page)).toBeVisible();
    for (const area of WHOLE_FLOOR) {
      await expect(
        mainFloorTile(page, area).getByRole("checkbox")
      ).toBeChecked();
      await expect(mainFloorTile(page, area)).toHaveText(
        MAIN_FLOOR_LABELS[area]
      );
    }
    // No tile tells the customer how long an area takes.
    await expect(areas(page)).not.toContainText(/\d+ ?(min|h)\b/);
  });

  test("unticking a tile prices the rest; ticking the fifth again returns to the whole floor", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Pick areas/);
    await mainFloorTile(page, "pantry").click();
    const four = WHOLE_FLOOR.filter((area) => area !== "pantry");
    await expect(estimate(page)).toContainText(
      dollars(expectedPrice({ mainFloor: four }).subtotalCents)
    );
    await expect(
      estimate(page).getByText(
        "Main floor: Kitchen, Living room, Dining room, Entrance and hallways"
      )
    ).toBeVisible();
    await expect(card(page, /^Pick areas/)).toBeChecked();

    await mainFloorTile(page, "pantry").click();
    await expect(card(page, /^Whole main floor/)).toBeChecked();
    await expect(areas(page)).toBeHidden();
    await expect(
      estimate(page).getByText("Main floor: All areas")
    ).toBeVisible();
  });

  test("unticking the last tile switches to 'Skip main floor'", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Pick areas/);
    for (const area of WHOLE_FLOOR) await mainFloorTile(page, area).click();
    await expect(card(page, /^Skip main floor/)).toBeChecked();
    await expect(areas(page)).toBeHidden();
    await expect(estimate(page)).toContainText("$180.00");
    await expect(estimate(page)).not.toContainText("Main floor");
  });

  test("going back to 'Pick areas' ticks every tile again", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Pick areas/);
    await mainFloorTile(page, "pantry").click();
    await choose(page, "Main floor", /^Skip main floor/);
    await choose(page, "Main floor", /^Pick areas/);
    for (const area of WHOLE_FLOOR) {
      await expect(
        mainFloorTile(page, area).getByRole("checkbox")
      ).toBeChecked();
    }
  });

  test("on a wide screen the three cards sit in one row", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBookingForm(page);
    const [whole, pick, skip] = await Promise.all(
      [/^Whole main floor/, /^Pick areas/, /^Skip main floor/].map(
        async (name) =>
          block(page).locator("label").filter({ hasText: name }).boundingBox()
      )
    );
    expect(pick!.y).toBeCloseTo(whole!.y, 0);
    expect(skip!.y).toBeCloseTo(whole!.y, 0);
    expect(pick!.x).toBeGreaterThan(whole!.x);
    expect(skip!.x).toBeGreaterThan(pick!.x);
  });

  const picks: [string, readonly MainFloorArea[], string][] = [
    ["the whole floor", WHOLE_FLOOR, "Main floor: All areas"],
    ["two areas", ["living-room", "pantry"], "Main floor: Living room, Pantry"],
    ["one area", ["entrance-hallways"], "Main floor: Entrance and hallways"],
  ];
  for (const [name, mainFloor, copy] of picks) {
    test(`${name} is stored in the table's order and worded the same in both emails`, async ({
      page,
    }) => {
      const who = await fillBooking(page, { mainFloor });
      await submitBooking(page);
      await expect(page).toHaveURL(/thank-you/);

      const [booking] = await storedBookings();
      expect(booking.main_floor).toEqual(
        WHOLE_FLOOR.filter((area) => mainFloor.includes(area))
      );
      expect(booking.estimated_subtotal_cents).toBe(
        expectedPrice({ mainFloor }).subtotalCents
      );

      const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
      const [customer] = await outbox.to(who.email);
      for (const email of [cleaner, customer]) {
        expect(email.html).toContain(copy);
        expect(email.html).not.toMatch(/kitchens/i);
      }
    });
  }
});
