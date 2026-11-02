import { expect, test } from "@playwright/test";
import {
  choose,
  dollars,
  expectedPrice,
  fillBooking,
  openBookingForm,
  openExtras,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
} from "./support/helpers";

// E2E-17: the fridge is either emptied out or full, and says so everywhere.

test.beforeEach(resetWorld);

const COPY = {
  emptied: "Fridge (emptied out)",
  full: "Fridge (full)",
} as const;

test.describe("E2E-17 the fridge choice", () => {
  test("a Fridge tile asks how full it is only once ticked", async ({
    page,
  }) => {
    await openBookingForm(page);
    const dialog = await openExtras(page);
    const tile = dialog.locator("label").filter({ hasText: /^Fridge$/ });
    const question = dialog.getByRole("group", {
      name: "How full is the fridge?",
      exact: true,
    });

    await expect(tile).toBeVisible();
    await expect(dialog.getByText("Fridge (deep clean)")).toHaveCount(0);
    await expect(dialog.getByText("Oven (deep clean)")).toBeVisible();
    await expect(question).toBeHidden();

    await tile.click();
    await expect(question).toBeVisible();
    await expect(question.getByLabel(/^Emptied out/)).toBeChecked();
    await expect(question).toContainText("Nothing inside, ready to clean");
    await expect(question).toContainText("We empty it first");
    // The buttons do not tell the customer how long each choice takes.
    await expect(question).not.toContainText(/\d+ ?(min|h)\b/);

    await choose(dialog, "How full is the fridge?", /^Full/);
    await expect(question.getByLabel(/^Full/)).toBeChecked();

    await tile.click();
    await expect(question).toBeHidden();
    await tile.click();
    await expect(question.getByLabel(/^Emptied out/)).toBeChecked();
  });

  test("the estimate follows the choice: none, emptied out, full", async ({
    page,
  }) => {
    // The form opens with no main floor chosen, so only the rooms are priced.
    const rooms = { mainFloor: [] };
    const none = expectedPrice(rooms).subtotalCents;
    const emptied = expectedPrice({
      ...rooms,
      fridge: "emptied",
    }).subtotalCents;
    const full = expectedPrice({ ...rooms, fridge: "full" }).subtotalCents;
    expect(emptied).toBeGreaterThan(none);
    expect(full).toBeGreaterThan(emptied);

    await openBookingForm(page);
    const card = page.locator("aside[aria-label='Your estimate']");
    await expect(card).toContainText(dollars(none));

    const dialog = await openExtras(page);
    await dialog
      .locator("label")
      .filter({ hasText: /^Fridge$/ })
      .click();
    await expect(card).toContainText(dollars(emptied));
    await expect(card.getByText(COPY.emptied, { exact: true })).toBeVisible();

    await choose(dialog, "How full is the fridge?", /^Full/);
    await expect(card).toContainText(dollars(full));
    await expect(card.getByText(COPY.full, { exact: true })).toBeVisible();
  });

  for (const fridge of ["emptied", "full"] as const) {
    test(`a ${fridge} fridge is stored and worded the same in both emails`, async ({
      page,
    }) => {
      const who = await fillBooking(page, { fridge });
      await submitBooking(page);
      await expect(page).toHaveURL(/thank-you/);

      const [booking] = await storedBookings();
      expect(booking.fridge).toBe(fridge);
      expect(booking.estimated_subtotal_cents).toBe(
        expectedPrice({ fridge }).subtotalCents
      );

      const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
      const [customer] = await outbox.to(who.email);
      for (const email of [cleaner, customer]) {
        expect(email.html).toContain(COPY[fridge]);
        expect(email.html).not.toContain("Inside fridge");
      }
    });
  }

  test("a booking without a fridge says nothing about one", async ({
    page,
  }) => {
    const who = await fillBooking(page, {});
    await submitBooking(page);
    await expect(page).toHaveURL(/thank-you/);

    expect((await storedBookings())[0].fridge).toBe("none");
    const [cleaner] = await outbox.to(process.env.ADMIN_EMAIL!);
    const [customer] = await outbox.to(who.email);
    for (const email of [cleaner, customer]) {
      expect(email.html).not.toMatch(/fridge/i);
    }
  });
});
