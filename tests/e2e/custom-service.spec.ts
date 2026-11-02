import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  adminLogin,
  choose,
  dollars,
  expectedPrice,
  fillBooking,
  openBookingForm,
  openCustomService,
  openExtras,
  outbox,
  resetWorld,
  setCustomServiceTime,
  storedBookings,
  submitBooking,
} from "./support/helpers";

// E2E-19: the custom service at the end of "Anything extra?". It starts as one
// dashed row. Tapping it opens a description and a time in 15-minute steps,
// priced like every other item. Problems are shown only after "Done".

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const TASK = "Bag up the garbage and take it outside";
const estimate = (page: Page) =>
  page.locator("aside[aria-label='Your estimate']");
const time = (dialog: Locator) =>
  dialog.getByLabel("Time needed count", { exact: true });
const plus = (dialog: Locator) =>
  dialog.getByRole("button", { name: "Increase Time needed" });
const minus = (dialog: Locator) =>
  dialog.getByRole("button", { name: "Decrease Time needed" });
const describe = (dialog: Locator) => dialog.getByLabel(/^Describe the task/);
const done = (dialog: Locator) => dialog.getByRole("button", { name: "Done" });
const NO_TIME = "Add how long it takes";
const NO_TASK = (dialog: Locator) =>
  dialog.getByText("Describe the task", { exact: true });

test.describe("E2E-19 the custom service", () => {
  test("it starts as a dashed row at the end of the dialog, with no section title", async ({
    page,
  }) => {
    await openBookingForm(page);
    const extras = page.getByRole("button", { name: /Anything extra\?/ });
    await expect(extras).toContainText(
      "Pets, fridge, oven, windows, upholstery"
    );
    await expect(extras).not.toContainText("custom service");
    const dialog = await openExtras(page);

    const titles = await dialog.locator("h3").allTextContents();
    expect(titles.at(-1)).toBe("Upholstery cleaning");
    expect(titles).not.toContain("Custom service");

    const row = dialog.getByRole("button", { name: /Add a custom service/ });
    await expect(row).toContainText(
      "A task we do not list, like removing garbage"
    );
    const chair = await dialog
      .getByRole("group", { name: /^Chair/ })
      .boundingBox();
    expect((await row.boundingBox())!.y).toBeGreaterThan(chair!.y);
    await expect(describe(dialog)).toBeHidden();
    await expect(time(dialog)).toBeHidden();
  });

  test("tapping the row opens a card with the description and the time", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await openCustomService(dialog);

    await expect(
      dialog.getByRole("heading", { name: "Custom service" })
    ).toBeVisible();
    await expect(describe(dialog)).toBeFocused();
    await expect(time(dialog)).toHaveText("0 min");
    await expect(
      dialog.getByRole("button", { name: /Add a custom service/ })
    ).toBeHidden();
    await expect(dialog).not.toContainText(/steps of 15/i);
    await expect(dialog).not.toContainText(/adds to your estimate/i);
  });

  test("the time moves in 15-minute steps, from 0 up to 8 hours", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await openCustomService(dialog);

    await expect(minus(dialog)).toBeDisabled();
    await plus(dialog).click();
    await expect(time(dialog)).toHaveText("15 min");
    await plus(dialog).click();
    await expect(time(dialog)).toHaveText("30 min");
    await setCustomServiceTime(dialog, 60);
    await expect(time(dialog)).toHaveText("1 h 30 min");
    await minus(dialog).click();
    await expect(time(dialog)).toHaveText("1 h 15 min");

    for (let step = 0; step < 27; step++) await plus(dialog).click();
    await expect(time(dialog)).toHaveText("8 h");
    await expect(plus(dialog)).toBeDisabled();
  });

  test("the estimate follows the time, by the price table's rule", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Whole main floor/);
    const before = expectedPrice({}).subtotalCents;
    await expect(estimate(page)).toContainText(dollars(before));
    await expect(estimate(page)).not.toContainText("Custom service");

    const dialog = await openExtras(page);
    await openCustomService(dialog);
    await describe(dialog).fill(TASK);
    await setCustomServiceTime(dialog, 120);

    const after = expectedPrice({
      customService: { description: TASK, minutes: 120 },
    }).subtotalCents;
    expect(after).toBeGreaterThan(before);
    await expect(dialog).toContainText(`Estimate ${dollars(after)} + GST`);
    await done(dialog).click();
    await expect(estimate(page)).toContainText(dollars(after));
    await expect(
      estimate(page).getByText("Custom service", { exact: true })
    ).toBeVisible();
  });

  test("nothing is said about a missing time until Done is pressed, then it clears as it is fixed", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await openCustomService(dialog);

    await describe(dialog).fill(TASK);
    await expect(dialog.getByText(NO_TIME)).toBeHidden();

    await done(dialog).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(NO_TIME)).toBeVisible();

    await plus(dialog).click();
    await expect(dialog.getByText(NO_TIME)).toBeHidden();
    await done(dialog).click();
    await expect(dialog).toBeHidden();
  });

  test("nothing is said about a missing description until Done is pressed", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await openCustomService(dialog);

    await plus(dialog).click();
    await expect(NO_TASK(dialog)).toBeHidden();

    await done(dialog).click();
    await expect(dialog).toBeVisible();
    await expect(NO_TASK(dialog)).toBeVisible();

    await describe(dialog).fill(TASK);
    await expect(NO_TASK(dialog)).toBeHidden();
    await done(dialog).click();
    await expect(dialog).toBeHidden();
  });

  test("closing with the X says nothing, but sending reopens the dialog at the problem", async ({
    page,
  }) => {
    await fillBooking(page, {});
    const dialog = await openExtras(page);
    await openCustomService(dialog);
    await describe(dialog).fill(TASK);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    await submitBooking(page);
    const reopened = page.getByRole("dialog", { name: "Anything extra?" });
    await expect(reopened).toBeVisible();
    await expect(reopened.getByText(NO_TIME)).toBeVisible();
    await expect(page).toHaveURL(/book-service/);
    expect(await storedBookings()).toHaveLength(0);

    await plus(reopened).click();
    await done(reopened).click();
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
  });

  test("Remove clears the task and brings back the dashed row", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Main floor", /^Whole main floor/);
    const before = expectedPrice({}).subtotalCents;
    const dialog = await openExtras(page);
    await openCustomService(dialog);
    await describe(dialog).fill(TASK);
    await setCustomServiceTime(dialog, 120);

    await dialog.getByRole("button", { name: "Remove" }).click();
    await expect(describe(dialog)).toBeHidden();
    await expect(
      dialog.getByRole("button", { name: /Add a custom service/ })
    ).toBeVisible();
    await expect(dialog).toContainText(`Estimate ${dollars(before)} + GST`);

    await dialog.getByRole("button", { name: /Add a custom service/ }).click();
    await expect(describe(dialog)).toHaveValue("");
    await expect(time(dialog)).toHaveText("0 min");
  });

  test("a task that was added is still there when the dialog is opened again", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await openCustomService(dialog);
    await describe(dialog).fill(TASK);
    await setCustomServiceTime(dialog, 60);
    await done(dialog).click();

    const again = await openExtras(page);
    await expect(describe(again)).toHaveValue(TASK);
    await expect(time(again)).toHaveText("1 h");
  });

  test("a custom service counts on the extras button", async ({ page }) => {
    await openBookingForm(page);
    const button = page.getByRole("button", { name: /Anything extra\?/ });
    const dialog = await openExtras(page);
    await openCustomService(dialog);
    await describe(dialog).fill(TASK);
    await setCustomServiceTime(dialog, 60);
    await done(dialog).click();
    await expect(button).toContainText(/1$/);
  });

  test("it is stored, priced and given to the cleaner, the customer and the admin dashboard", async ({
    page,
  }) => {
    const journey = {
      customService: { description: TASK, minutes: 120 },
    };
    const who = await fillBooking(page, journey);
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);

    const [booking] = await storedBookings();
    expect(booking).toMatchObject({
      custom_service_description: TASK,
      custom_service_minutes: 120,
      estimated_subtotal_cents: expectedPrice(journey).subtotalCents,
    });

    const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
    const [customer] = await outbox.to(who.email);
    for (const email of [cleaner, customer]) {
      expect(email.html).toContain(`${TASK} (2 h)`);
    }

    await adminLogin(page);
    await page.getByText("Full Service Details").first().click();
    await expect(page.getByText(TASK).first()).toBeVisible();
    await expect(page.getByText("Custom", { exact: true })).toBeVisible();
  });

  test("a booking without one stores nothing and the emails stay silent about it", async ({
    page,
  }) => {
    const who = await fillBooking(page, {});
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);

    expect((await storedBookings())[0]).toMatchObject({
      custom_service_description: "",
      custom_service_minutes: 0,
    });
    const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
    const [customer] = await outbox.to(who.email);
    for (const email of [cleaner, customer]) {
      expect(email.html).not.toMatch(/custom service/i);
    }
  });
});
