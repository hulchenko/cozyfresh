import { expect, test, type Page } from "@playwright/test";
import { addDays, businessDate, isBookableDate } from "@/lib/booking-utils";
import {
  acceptTerms,
  addOneRoom,
  customer,
  db,
  fillBooking,
  openDate,
  outbox,
  pickDate,
  resetWorld,
  seedBooking,
  storedBookings,
  submitBooking,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const next = (page: Page) =>
  page.getByRole("button", { name: "Continue" }).first();

async function toDateStep(page: Page) {
  await page.goto("/book-service");
  await page
    .getByLabel("Home Size *")
    .selectOption({ label: "Under 1,200 sq ft" });
  await addOneRoom(page);
  await next(page).click();
  await next(page).click();
  await expect(
    page.getByRole("heading", { name: /pick a day/i })
  ).toBeVisible();
}

test.describe("E2E-04 wizard navigation", () => {
  test("each step blocks Continue until its own fields are valid", async ({
    page,
  }) => {
    await page.goto("/book-service");
    await next(page).click();
    await expect(page.getByText("Please choose your home size")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /tell us about your home/i })
    ).toBeVisible();

    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await next(page).click();
    await expect(
      page.getByText("Please add at least one bedroom, bathroom or kitchen")
    ).toBeVisible();

    await addOneRoom(page);
    await next(page).click();
    await next(page).click(); // extras are optional
    await next(page).click();
    await expect(page.getByText("Please select a date")).toBeVisible();

    await pickDate(page, openDate());
    await next(page).click();
    await next(page).click();
    await expect(page.getByText("Please enter your full name")).toBeVisible();
    await expect(
      page.getByText("Please enter a valid phone number")
    ).toBeVisible();
    await expect(
      page.getByText("Please enter your property address")
    ).toBeVisible();
  });

  test("an invalid email and short phone are explained", async ({ page }) => {
    await toDateStep(page);
    await pickDate(page, openDate());
    await next(page).click();
    await page.getByLabel("Full name *").fill("Anna Smith");
    await page.getByLabel("Email *").fill("not-an-email");
    await page.getByLabel("Phone *").fill("12345");
    await page.getByLabel("Property address *").fill("123 Main St SW");
    await next(page).click();
    await expect(
      page.getByText("Please enter a valid email address")
    ).toBeVisible();
    await expect(
      page.getByText("Please enter a valid phone number")
    ).toBeVisible();
  });

  test("terms must be accepted before sending", async ({ page }) => {
    await fillBooking(page);
    await page
      .getByRole("button", { name: /Send my booking request/ })
      .first()
      .click();
    await expect(
      page.getByText("Please accept the terms and conditions")
    ).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);
  });

  test("going back keeps what was entered", async ({ page }) => {
    await page.goto("/book-service");
    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "1,200 sq ft or more" });
    await addOneRoom(page);
    await page
      .getByLabel("Pet Hair Level *")
      .selectOption({ label: "Heavy pet hair" });
    await next(page).click();
    await page.getByLabel("Basement").check();
    await next(page).click();
    await page.getByRole("button", { name: "Back" }).first().click();
    await expect(page.getByLabel("Basement")).toBeChecked();
    await page.getByRole("button", { name: "Back" }).first().click();
    await expect(page.getByLabel("Home Size *")).toHaveValue("1200");
    await expect(page.getByLabel("Pet Hair Level *")).toHaveValue("heavy");
  });

  test("Edit on the review page jumps to that step and the change shows up", async ({
    page,
  }) => {
    await fillBooking(page);
    await page.getByRole("button", { name: "Edit" }).nth(2).click(); // contact information
    await page.getByLabel("City *").selectOption({ label: "Airdrie" });
    await next(page).click();
    await expect(
      page.getByRole("heading", { name: /one last look/i })
    ).toBeVisible();
    await expect(page.getByText("Airdrie").first()).toBeVisible();
    await expect(
      page.locator("aside[aria-label='Your estimate']")
    ).toContainText("Travel fee");
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect((await storedBookings())[0]).toMatchObject({
      city: "airdrie",
      travel_fee_cents: 5000,
    });
  });

  test("the progress bar follows the step", async ({ page }) => {
    await page.goto("/book-service");
    await expect(page.locator("li[aria-current='step']")).toContainText(
      "Your home"
    );
    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await addOneRoom(page);
    await next(page).click();
    await expect(page.locator("li[aria-current='step']")).toContainText(
      "Extras"
    );
  });

  test("refreshing mid-way starts over without breaking", async ({ page }) => {
    await page.goto("/book-service");
    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await addOneRoom(page);
    await next(page).click();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: /tell us about your home/i })
    ).toBeVisible();
  });

  test("double-clicking send creates one booking and one email pair", async ({
    page,
  }) => {
    const who = await fillBooking(page);
    await acceptTerms(page);
    await page
      .getByRole("button", { name: /Send my booking request/ })
      .first()
      .dblclick();
    await expect(page).toHaveURL(/thank-you/);
    await expect.poll(async () => (await storedBookings()).length).toBe(1);
    expect(await outbox.to(who.email)).toHaveLength(1);
    expect(await outbox.to(process.env.ADMIN_EMAIL!)).toHaveLength(1);
  });

  test("the keyboard can drive a step", async ({ page }) => {
    await page.goto("/book-service");
    await next(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Please choose your home size")).toBeVisible();

    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await addOneRoom(page);
    await next(page).focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByText("Optional. Skip this if you just need the basics.")
    ).toBeVisible();
  });
});

test.describe("E2E-05 the calendar agrees with the booking rules", () => {
  test("every day offered is one the server would accept", async ({ page }) => {
    const full = openDate(3);
    const busy = openDate(4);
    await seedBooking({ booking_date: full });
    await seedBooking({ booking_date: full });
    await db().from("manual_day_blocks").insert({ booking_date: busy });

    await toDateStep(page);
    let checked = 0;
    for (let month = 0; month < 4; month++) {
      for (const cell of await page.locator("td[data-day]:has(button)").all()) {
        const day = (await cell.getAttribute("data-day"))!;
        const expectedOpen =
          isBookableDate(day) && day !== full && day !== busy;
        expect(await cell.locator("button").isEnabled(), day).toBe(
          expectedOpen
        );
        checked += 1;
      }
      if (month < 3)
        await page.getByRole("button", { name: /next month/i }).click();
    }
    expect(checked).toBeGreaterThan(80);
  });

  test("today, Sundays, a full day and a busy day cannot be picked", async ({
    page,
  }) => {
    const full = openDate(2);
    await seedBooking({ booking_date: full });
    await seedBooking({ booking_date: full });
    const busy = openDate(5);
    await db().from("manual_day_blocks").insert({ booking_date: busy });
    await toDateStep(page);
    for (const day of [businessDate(), full, busy]) {
      const button = page.locator(`td[data-day="${day}"] button`);
      if (await button.count()) await expect(button).toBeDisabled();
    }
    let sunday = addDays(businessDate(), 2);
    while (new Date(`${sunday}T00:00:00Z`).getUTCDay() !== 0)
      sunday = addDays(sunday, 1);
    await expect(
      page.locator(`td[data-day="${sunday}"] button`)
    ).toBeDisabled();
  });

  test("a day another customer just filled shows as taken after a reload", async ({
    page,
  }) => {
    const day = openDate(2);
    await toDateStep(page);
    await expect(page.locator(`td[data-day="${day}"] button`)).toBeEnabled();
    await seedBooking({ booking_date: day });
    await seedBooking({ booking_date: day });
    await toDateStep(page);
    await expect(page.locator(`td[data-day="${day}"] button`)).toBeDisabled();
  });

  test("regular visits are offered only for regular and deep cleans", async ({
    page,
  }) => {
    await page.goto("/book-service");
    await page
      .getByLabel("Service Type *")
      .selectOption({ label: "Airbnb / short-term rental turnover" });
    await page
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await addOneRoom(page);
    await next(page).click();
    await next(page).click();
    await expect(page.getByText("Want us to come regularly?")).toHaveCount(0);
  });
});

test.describe("E2E-06 / E2E-09 competing for a day", () => {
  test("two customers race for the last slot: one books, the other picks another day", async ({
    browser,
  }) => {
    const day = openDate(1);
    await seedBooking({ booking_date: day }); // one slot left

    const pages = await Promise.all(
      [0, 1].map(async () => {
        const context = await browser.newContext();
        const page = await context.newPage();
        await fillBooking(page, { date: day, who: customer() });
        return page;
      })
    );

    await Promise.all(
      pages.map(async (page) => {
        await acceptTerms(page);
        await page
          .getByRole("button", { name: /Send my booking request/ })
          .first()
          .click();
      })
    );

    await expect
      .poll(
        async () =>
          (await storedBookings()).filter((b) => b.booking_date === day).length
      )
      .toBe(2);
    await Promise.all(
      pages.map((page) =>
        expect(
          page
            .locator("[role=alert], h1")
            .filter({ hasText: /fully booked|request received/i })
            .first()
        ).toBeVisible()
      )
    );
    const winners = pages.filter((page) => /thank-you/.test(page.url()));
    const losers = pages.filter((page) => !/thank-you/.test(page.url()));
    expect(winners).toHaveLength(1);
    expect(losers).toHaveLength(1);

    const loser = losers[0];
    await expect(loser.getByText(/fully booked/i)).toBeVisible();
    await loser.getByRole("button", { name: "Edit" }).nth(1).click(); // booking date
    await pickDate(loser, openDate(8));
    await next(loser).click();
    await next(loser).click();
    await submitBooking(loser);
    await expect(loser).toHaveURL(/thank-you/);
    expect(await storedBookings()).toHaveLength(3);
  });

  test("a day marked busy while the customer is on the last step is refused politely", async ({
    page,
  }) => {
    const day = openDate(1);
    await fillBooking(page, { date: day });
    await db().from("manual_day_blocks").insert({ booking_date: day });
    await acceptTerms(page);
    await page
      .getByRole("button", { name: /Send my booking request/ })
      .first()
      .click();
    await expect(page.getByText(/fully booked/i)).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);
    expect(await outbox.all()).toHaveLength(0);
  });
});
