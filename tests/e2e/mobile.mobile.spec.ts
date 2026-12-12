import { expect, test } from "@playwright/test";
import {
  customer,
  dollars,
  expectedPrice,
  fillBooking,
  openDate,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
  openBookingForm,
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
