import { expect, test } from "@playwright/test";
import {
  adminLogin,
  customer,
  dollars,
  expectedPrice,
  fillBooking,
  openDate,
  outbox,
  resetWorld,
  seedBooking,
  storedBookings,
  submitBooking,
  openBookingForm,
  openExtras,
  openNotes,
} from "./support/helpers";

// E2E-11: the same journeys on a phone (Pixel 7, 412 px wide).
test.beforeEach(resetWorld);
test.setTimeout(60_000);

// Measured against the device width: when the page overflows, a phone widens
// its layout viewport to fit, so comparing with window.innerWidth always passes.
const noSideScroll = (page: import("@playwright/test").Page) =>
  page.evaluate(
    (deviceWidth) => document.documentElement.scrollWidth <= deviceWidth + 1,
    page.viewportSize()!.width
  );

test("a customer books from a phone, using the estimate bar", async ({
  page,
}) => {
  const journey = {
    city: "airdrie" as const,
    pets: "light" as const,
    date: openDate(2),
    // A long email must wrap, not push the page sideways.
    who: customer({
      email: `a.rather.long.email.address.${Date.now()}@mail.example-company.com`,
    }),
  };
  const price = expectedPrice(journey);
  await openBookingForm(page);
  expect(await noSideScroll(page)).toBe(true);

  const who = await fillBooking(page, journey);
  expect(await noSideScroll(page)).toBe(true);
  const bar = page.getByRole("button", { name: /Your estimate/ });
  await expect(bar).toBeVisible();
  await expect(bar).toContainText(dollars(price.subtotalCents));

  await submitBooking(page);
  await expect(page).toHaveURL(/thank-you/);
  expect(await noSideScroll(page)).toBe(true);
  const [booking] = await storedBookings();
  expect(booking.estimated_total_cents).toBe(price.totalCents);
  expect(await outbox.to(who.email)).toHaveLength(1);
});

test("the estimate details open from the bar and close again", async ({
  page,
}) => {
  await openBookingForm(page);
  await page.getByRole("button", { name: "Show details" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText("What you pay");
  await expect(sheet).toContainText("What we'll clean");
  await expect(sheet).toContainText("+ GST");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the extras and notes dialogs fit a phone and close again", async ({
  page,
}) => {
  await openBookingForm(page);
  for (const open of [openExtras, openNotes]) {
    const dialog = await open(page);
    expect(await noSideScroll(page)).toBe(true);
    const box = await dialog.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();
  }
});

test("every public page fits the screen", async ({ page }) => {
  for (const url of [
    "/",
    "/faq",
    "/get-your-price",
    "/book-service",
    "/privacy",
    "/terms",
  ]) {
    await page.goto(url);
    expect(await noSideScroll(page), url).toBe(true);
  }
});

test("the admin dashboard and the cancel page fit the screen and work by touch", async ({
  page,
}) => {
  const booking = await seedBooking({
    booking_date: openDate(2),
    customer_name: "Mobile Mia",
  });
  await page.goto(`/cancel/${booking.cancellation_token}`);
  expect(await noSideScroll(page)).toBe(true);

  await adminLogin(page);
  await expect(page.getByText("Mobile Mia")).toBeVisible();
  expect(await noSideScroll(page)).toBe(true);
  await page.goto("/admin/dashboard?section=calendar");
  expect(await noSideScroll(page)).toBe(true);
});

test("the contact form works on a phone", async ({ page }) => {
  await page.goto("/#contact");
  const form = page.getByRole("form", { name: "Contact form" });
  await form.getByLabel("Full name").fill("Anna Smith");
  await form.getByLabel("Email").fill("anna@example.com");
  await form
    .getByLabel("How can we help?")
    .fill("Do you clean condos downtown?");
  await form.getByRole("button", { name: /send message/i }).tap();
  await expect(page.getByText("Thanks! Your message was sent.")).toBeVisible();
});

test("on a phone the type cards stack and the repeat choices fit", async ({
  page,
}) => {
  await openBookingForm(page);
  const cards = page
    .getByRole("group", { name: "Type of cleaning", exact: true })
    .locator("label");
  const [first, second] = await Promise.all(
    [0, 1].map((i) => cards.nth(i).boundingBox())
  );
  expect(second!.y).toBeGreaterThan(first!.y + first!.height - 1);
  const repeat = page.getByRole("group", {
    name: "Repeat this visit",
    exact: true,
  });
  await expect(repeat.locator("label")).toHaveCount(4);
  expect(await noSideScroll(page)).toBe(true);
});

test("on a phone the home size buttons share a row, as do 'Pick areas' and 'Skip main floor'", async ({
  page,
}) => {
  await openBookingForm(page);
  const box = (group: string, label: RegExp) =>
    page
      .getByRole("group", { name: group, exact: true })
      .locator("label")
      .filter({ hasText: label })
      .boundingBox();

  const [small, large] = await Promise.all([
    box("Home size", /^Under 1,200/),
    box("Home size", /^1,200 sq ft or more/),
  ]);
  expect(large!.y).toBeCloseTo(small!.y, 0);
  expect(large!.x).toBeGreaterThan(small!.x + small!.width - 1);

  const [whole, pick, skip] = await Promise.all([
    box("Main floor", /^Whole main floor/),
    box("Main floor", /^Pick areas/),
    box("Main floor", /^Skip main floor/),
  ]);
  expect(pick!.y).toBeGreaterThan(whole!.y + whole!.height - 1);
  expect(skip!.y).toBeCloseTo(pick!.y, 0);
  expect(skip!.x).toBeGreaterThan(pick!.x + pick!.width - 1);
  expect(await noSideScroll(page)).toBe(true);
});

test("the footer comes back after leaving the booking page on a phone", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.locator("body > footer");
  await expect(footer).toBeVisible();

  await page.locator('a[href="/book-service"]:visible').first().click();
  await expect(page.locator("[data-booking-flow]")).toBeVisible();
  await expect(footer).toBeHidden();

  await page.locator('a[href="/"]:visible').first().click();
  await expect(page).toHaveURL("/");
  await expect(footer).toBeVisible();
});
