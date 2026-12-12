import { expect, test } from "@playwright/test";
import {
  fillBooking,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const cancelButton = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "Cancel booking" });

test("E2E-07 cancelling in good time, from the thank-you page", async ({
  page,
}) => {
  const who = await fillBooking(page);
  await submitBooking(page);
  await expect(page).toHaveURL(/thank-you/);

  await page.getByRole("link", { name: "Cancel booking" }).click();
  await expect(
    page.getByRole("heading", { name: "Cancel this booking?" })
  ).toBeVisible();
  await expect(page.getByText(/less than 24 hours/i)).toHaveCount(0);

  await cancelButton(page).click();
  await expect(
    page.getByRole("heading", { name: "Booking cancelled" })
  ).toBeVisible();

  const [booking] = await storedBookings();
  expect(booking).toMatchObject({
    status: "cancelled",
    late_cancellation: false,
  });
  expect(booking.cancelled_at).not.toBeNull();
  const customerEmails = await outbox.to(who.email);
  expect(customerEmails.map((e) => e.subject)).toEqual(
    expect.arrayContaining([expect.stringMatching(/cancelled/i)])
  );

  // The old links now say so.
  await page.goto(`/cancel/${booking.cancellation_token}`);
  await expect(
    page.getByRole("heading", { name: "Already cancelled" })
  ).toBeVisible();
  await page.goto(`/thank-you/${booking.cancellation_token}`);
  await expect(
    page.getByRole("heading", { name: "This booking was cancelled" })
  ).toBeVisible();
});
