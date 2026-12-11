import { expect, test, type Page } from "@playwright/test";
import {
  addDays,
  businessDate,
  formatDate,
  isBookableDate,
  nextAvailableDate,
} from "@/lib/business-calendar";
import {
  choose,
  customer,
  db,
  fillBooking,
  openBookingForm,
  openDate,
  openExtras,
  openNotes,
  outbox,
  pickDate,
  pickMainFloor,
  WHOLE_FLOOR,
  resetWorld,
  seedBooking,
  sendButton,
  setRooms,
  showDate,
  storedBookings,
  submitBooking,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const estimate = (page: Page) =>
  page.locator("aside[aria-label='Your estimate']");

test.describe("E2E-04 the booking form", () => {
  test("an untouched form already prices a typical home", async ({ page }) => {
    await openBookingForm(page);
    await expect(page.getByLabel("Bedrooms count")).toHaveText("2");
    await expect(page.getByLabel("Bathrooms count")).toHaveText("1");
    await expect(page.getByLabel("Kitchens count")).toHaveCount(0);
    await expect(page.getByLabel(/^Whole main floor/)).not.toBeChecked();
    await expect(estimate(page)).toContainText("$180.00"); // the 2 h minimum
    await expect(estimate(page)).toContainText("+ GST");
  });

  test("sending an empty form says what is missing and sends nothing", async ({
    page,
  }) => {
    await openBookingForm(page);
    await submitBooking(page);
    await expect(page.getByText("Please enter your full name")).toBeVisible();
    await expect(
      page.getByText("Please enter a valid email address")
    ).toBeVisible();
    await expect(
      page.getByText("Please enter a valid phone number")
    ).toBeVisible();
    await expect(
      page.getByText("Please enter your street address")
    ).toBeVisible();
    await expect(
      page.getByText("Please choose an option for the main floor")
    ).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);
  });

  test("at least one room is needed", async ({ page }) => {
    await openBookingForm(page);
    await setRooms(page, "Bedrooms", 0);
    await setRooms(page, "Bathrooms", 0);
    await pickMainFloor(page, []);
    await submitBooking(page);
    await expect(
      page.getByText(
        "Please add at least one bedroom, bathroom or main floor area"
      )
    ).toBeVisible();
    await choose(page, "Main floor", /^Whole main floor/);
    await expect(
      page.getByText(
        "Please add at least one bedroom, bathroom or main floor area"
      )
    ).toBeHidden();
  });

  test("an invalid email and short phone are explained", async ({ page }) => {
    await openBookingForm(page);
    await page.getByLabel("Your name *").fill("Anna Smith");
    await page.getByLabel("Email *").fill("not-an-email");
    await page.getByLabel("Phone *").fill("12345");
    await submitBooking(page);
    await expect(
      page.getByText("Please enter a valid email address")
    ).toBeVisible();
    await expect(
      page.getByText("Please enter a valid phone number")
    ).toBeVisible();
  });

  test("agreeing to the terms is the line under the button", async ({
    page,
  }) => {
    await openBookingForm(page);
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    const consent = page.getByText(/By sending, you agree to our/);
    await expect(
      consent.getByRole("link", { name: "Terms of Service" })
    ).toHaveAttribute("href", "/terms");
    await expect(
      consent.getByRole("link", { name: "Privacy Policy" })
    ).toHaveAttribute("href", "/privacy");
  });

  test("extras live in a dialog, count on the button and move the estimate", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    await dialog.locator("label").filter({ hasText: "Basement" }).click();
    await choose(dialog, "Pet hair", "Heavy");
    await expect(dialog).toContainText("Estimate");
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();

    await expect(
      page.getByRole("button", { name: /Anything extra\?/ })
    ).toContainText("2");
    await expect(estimate(page)).toContainText("Pet hair");
    await expect(estimate(page)).toContainText("Basement");

    const again = await openExtras(page);
    await expect(
      again.getByRole("group", { name: "Pet hair" }).getByLabel("Heavy")
    ).toBeChecked();
    await page.keyboard.press("Escape");
    await expect(again).toBeHidden();
  });

  test("the notes dialog keeps what was typed", async ({ page }) => {
    await openBookingForm(page);
    const dialog = await openNotes(page);
    await dialog.getByLabel(/^Parking/).fill("Visitor P1");
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(
      page.getByRole("button", { name: /Anything we should know\?/ })
    ).toContainText("1");
    const again = await openNotes(page);
    await expect(again.getByLabel(/^Parking/)).toHaveValue("Visitor P1");
  });

  test("refreshing starts over without breaking", async ({ page }) => {
    await openBookingForm(page);
    await setRooms(page, "Bedrooms", 5);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: /tell us about your home/i })
    ).toBeVisible();
    await expect(page.getByLabel("Bedrooms count")).toHaveText("2");
  });

  test("double-clicking send creates one booking and one email pair", async ({
    page,
  }) => {
    const who = await fillBooking(page);
    await sendButton(page).dblclick();
    await expect(page).toHaveURL(/thank-you/);
    await expect.poll(async () => (await storedBookings()).length).toBe(1);
    expect(await outbox.to(who.email)).toHaveLength(1);
    expect(await outbox.to(process.env.ADMIN_EMAIL!)).toHaveLength(1);
  });

  test("the keyboard can send the form", async ({ page }) => {
    await openBookingForm(page);
    await sendButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Please enter your full name")).toBeVisible();
  });

  test("the street address is required, and sits next to the city", async ({
    page,
  }) => {
    await openBookingForm(page);
    await pickMainFloor(page, WHOLE_FLOOR);
    await page.getByLabel("Your name *").fill("Anna Smith");
    await page.getByLabel("Email *").fill("anna@example.com");
    await page.getByLabel("Phone *").fill("(403) 555-0123");
    await submitBooking(page);
    await expect(
      page.getByText("Please enter your street address")
    ).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);

    await page.getByLabel(/^Street address/).fill("123 Main St SW");
    await expect(
      page.getByText("Please enter your street address")
    ).toBeHidden();
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect((await storedBookings())[0].customer_address).toBe("123 Main St SW");
  });
});

test.describe("E2E-04c basic checks on what the customer types", () => {
  const send = async (page: Page, o: Record<string, string>) => {
    await openBookingForm(page);
    await pickMainFloor(page, WHOLE_FLOOR);
    const who = { ...customer(), ...o };
    await page.getByLabel("Your name *").fill(who.name);
    await page.getByLabel("Email *").fill(who.email);
    await page.getByLabel("Phone *").fill(who.phone);
    await page.getByLabel(/^Street address/).fill(who.address);
    await submitBooking(page);
    return who;
  };

  for (const phone of [
    "000-000-0000",
    "1111111111",
    "403-555-CLEAN",
    "403 555 0123 ext 5",
    "4444444444444444444444444",
    "+44 20 7946 0958",
  ]) {
    test(`a phone number like ${JSON.stringify(phone)} is refused`, async ({
      page,
    }) => {
      await send(page, { phone });
      await expect(
        page.getByText("Please enter a valid phone number")
      ).toBeVisible();
      expect(await storedBookings()).toHaveLength(0);
    });
  }

  for (const address of ["Calgary", "xxxxx", "12345", "12 A", "     "]) {
    test(`a street address like ${JSON.stringify(address)} is refused`, async ({
      page,
    }) => {
      await send(page, { address });
      await expect(
        page.getByText("Please enter your street address")
      ).toBeVisible();
      expect(await storedBookings()).toHaveLength(0);
    });
  }

  for (const name of ["     ", "A", "1234", "--", "\u{1F436}\u{1F436}"]) {
    test(`a name like ${JSON.stringify(name)} is refused`, async ({ page }) => {
      await send(page, { name });
      await expect(page.getByText("Please enter your full name")).toBeVisible();
      expect(await storedBookings()).toHaveLength(0);
    });
  }

  test("spaces around and inside the text are cleaned up before saving", async ({
    page,
  }) => {
    const who = await send(page, {
      name: "  anna    Smith ",
      address: "   12   Oak  Street SW   ",
      phone: "  4035550123  ",
    });
    await expect(page).toHaveURL(/thank-you/, { timeout: 15000 });
    const [row] = await storedBookings();
    expect(row).toMatchObject({
      customer_name: "anna Smith",
      customer_address: "12 Oak Street SW",
      customer_phone: "(403) 555-0123",
      customer_email: who.email.toLowerCase(),
    });
  });

  test("a note with only spaces is not saved", async ({ page }) => {
    await fillBooking(page, { parking: "   ", notes: "   " });
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/, { timeout: 15000 });
    expect(await storedBookings()).toMatchObject([
      { parking_instructions: null, additional_notes: null },
    ]);
  });
});

test.describe("E2E-04b next available day", () => {
  const nextCard = (page: Page) =>
    page
      .getByRole("group", { name: "Day", exact: true })
      .locator("label")
      .filter({ hasText: "Next available day" });

  test("shows the real date, selected by default, and books it", async ({
    page,
  }) => {
    const expected = nextAvailableDate([])!;
    await fillBookingExceptDay(page);
    await expect(nextCard(page)).toContainText(
      formatDate(expected, "dayShort")
    );
    await expect(nextCard(page).getByRole("radio")).toBeChecked();
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect((await storedBookings())[0].booking_date).toBe(expected);
  });

  test("skips a day that is booked or marked busy", async ({ page }) => {
    const first = nextAvailableDate([])!;
    await seedBooking({ booking_date: first });
    const second = nextAvailableDate([first])!;
    await db().from("manual_day_blocks").insert({ booking_date: second });
    const expected = nextAvailableDate([first, second])!;

    await openBookingForm(page);
    await expect(nextCard(page)).toContainText(
      formatDate(expected, "dayShort")
    );
    await expect(nextCard(page)).not.toContainText(
      formatDate(first, "dayShort")
    );
  });

  test("choosing a date books that day instead", async ({ page }) => {
    const day = openDate(5);
    await fillBooking(page, { date: day });
    await expect(nextCard(page).getByRole("radio")).not.toBeChecked();
    await expect(
      page
        .getByRole("group", { name: "Day", exact: true })
        .locator("label")
        .filter({ hasText: "Choose a date" })
    ).toContainText(formatDate(day, "dayShort"));
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);
    expect((await storedBookings())[0].booking_date).toBe(day);
  });

  test("choosing a date without picking one asks for a day", async ({
    page,
  }) => {
    await openBookingForm(page);
    await choose(page, "Day", /Choose a date/);
    await page.getByLabel("Your name *").fill("Anna Smith");
    await page.getByLabel("Email *").fill("anna@example.com");
    await page.getByLabel("Phone *").fill("(403) 555-0123");
    await page.getByLabel(/^Street address/).fill("123 Main St SW");
    await submitBooking(page);
    await expect(page.getByText("Please select a date")).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);
  });

  /** Everything filled in except the day, which stays on "Next available". */
  async function fillBookingExceptDay(page: Page) {
    const who = customer();
    await openBookingForm(page);
    await pickMainFloor(page, WHOLE_FLOOR);
    await page.getByLabel("Your name *").fill(who.name);
    await page.getByLabel("Email *").fill(who.email);
    await page.getByLabel("Phone *").fill(who.phone);
    await page.getByLabel(/^Street address/).fill(who.address);
  }
});

test.describe("E2E-05 the calendar agrees with the booking rules", () => {
  test("every day offered is one the server would accept", async ({ page }) => {
    const booked = openDate(3);
    const busy = openDate(4);
    await seedBooking({ booking_date: booked });
    await db().from("manual_day_blocks").insert({ booking_date: busy });

    await openBookingForm(page);
    await showDate(page, booked);
    let checked = 0;
    for (let month = 0; month < 4; month++) {
      for (const cell of await page.locator("td[data-day]:has(button)").all()) {
        const day = (await cell.getAttribute("data-day"))!;
        const expectedOpen =
          isBookableDate(day) && day !== booked && day !== busy;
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

  test("today, Sundays, a booked day and a busy day cannot be picked", async ({
    page,
  }) => {
    const booked = openDate(2);
    await seedBooking({ booking_date: booked });
    const busy = openDate(5);
    await db().from("manual_day_blocks").insert({ booking_date: busy });
    await openBookingForm(page);
    await choose(page, "Day", /Choose a date/);
    for (const day of [businessDate(), booked, busy]) {
      const button = page.locator(`td[data-day="${day}"] button`);
      if (await button.count()) await expect(button).toBeDisabled();
    }
    let sunday = addDays(businessDate(), 2);
    while (new Date(`${sunday}T00:00:00Z`).getUTCDay() !== 0)
      sunday = addDays(sunday, 1);
    await expect(await showDate(page, sunday)).toBeDisabled();
  });

  test("a day another customer just booked shows as taken after a reload", async ({
    page,
  }) => {
    const day = openDate(2);
    await openBookingForm(page);
    await choose(page, "Day", /Choose a date/);
    await expect(await showDate(page, day)).toBeEnabled();
    await seedBooking({ booking_date: day });
    await openBookingForm(page);
    await choose(page, "Day", /Choose a date/);
    await expect(await showDate(page, day)).toBeDisabled();
  });
});

test.describe("E2E-06 / E2E-09 competing for a day", () => {
  test("two customers race for the same day: one books, the other picks another day", async ({
    browser,
  }) => {
    const day = openDate(1);

    const pages = await Promise.all(
      [0, 1].map(async () => {
        const context = await browser.newContext();
        const page = await context.newPage();
        await fillBooking(page, { date: day, who: customer() });
        return page;
      })
    );

    await Promise.all(pages.map((page) => submitBooking(page)));

    await expect
      .poll(
        async () =>
          (await storedBookings()).filter((b) => b.booking_date === day).length
      )
      .toBe(1);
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
    await pickDate(loser, openDate(8));
    await submitBooking(loser);
    await expect(loser).toHaveURL(/thank-you/);
    expect(await storedBookings()).toHaveLength(2);
  });

  test("a day marked busy while the customer is filling in the form is refused politely", async ({
    page,
  }) => {
    const day = openDate(1);
    await fillBooking(page, { date: day });
    await db().from("manual_day_blocks").insert({ booking_date: day });
    await submitBooking(page);
    await expect(page.getByText(/fully booked/i)).toBeVisible();
    expect(await storedBookings()).toHaveLength(0);
    expect(await outbox.all()).toHaveLength(0);
  });
});
