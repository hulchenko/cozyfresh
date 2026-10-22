import { expect, test } from "@playwright/test";
import { addDays, businessDate } from "@/lib/booking-utils";
import {
  db,
  fillBooking,
  openDate,
  outbox,
  resetWorld,
  seedBooking,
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

test("E2E-07 cancelling from the email link", async ({ page }) => {
  const who = await fillBooking(page);
  await submitBooking(page);
  await expect(page).toHaveURL(/thank-you/);
  const [confirmation] = await outbox.to(who.email);
  const link = confirmation.html.match(/href="([^"]*\/cancel\/[\w-]{32})"/)![1];
  await page.goto(new URL(link).pathname);
  await expect(
    page.getByRole("heading", { name: "Cancel this booking?" })
  ).toBeVisible();
});

test("E2E-07 keeping the booking leads back to the thank-you page", async ({
  page,
}) => {
  const booking = await seedBooking();
  await page.goto(`/cancel/${booking.cancellation_token}`);
  await page.getByRole("link", { name: "Keep my booking" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/thank-you/${booking.cancellation_token}`)
  );
  expect((await storedBookings())[0].status).toBe("active");
});

test("E2E-07 under 24 hours: a warning first, then a flagged cancellation", async ({
  page,
}) => {
  const tomorrow = addDays(businessDate(), 1);
  const booking = await seedBooking({ booking_date: tomorrow });
  await page.goto(`/cancel/${booking.cancellation_token}`);
  await expect(page.getByText(/less than 24 hours/i)).toBeVisible();
  await expect(page.getByText(/\$180/).first()).toBeVisible();

  await cancelButton(page).click();
  await expect(
    page.getByRole("heading", { name: "Booking cancelled" })
  ).toBeVisible();
  expect((await storedBookings())[0]).toMatchObject({
    status: "cancelled",
    late_cancellation: true,
  });
  const [notice] = await outbox.to(process.env.ADMIN_EMAIL!);
  expect(notice.subject).toMatch(/late cancellation/i);
});

test("E2E-07 from the day itself, online cancelling is closed", async ({
  page,
}) => {
  const booking = await seedBooking({ booking_date: businessDate() });
  await page.goto(`/cancel/${booking.cancellation_token}`);
  await expect(
    page.getByRole("heading", { name: "Too late to cancel online" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /text us/i })).toBeVisible();
  await expect(cancelButton(page)).toHaveCount(0);
  expect((await storedBookings())[0].status).toBe("active");
  expect(await outbox.all()).toHaveLength(0);
});

test("E2E-07 a completed booking, an unknown link and a garbage link", async ({
  page,
}) => {
  const done = await seedBooking({
    status: "completed",
    booking_date: addDays(businessDate(), -3),
  });
  await page.goto(`/cancel/${done.cancellation_token}`);
  await expect(
    page.getByRole("heading", { name: "This booking is complete" })
  ).toBeVisible();

  for (const token of [
    "B".repeat(32),
    "nope",
    "x".repeat(500),
    "%27%20OR%201%3D1",
  ]) {
    await page.goto(`/cancel/${token}`);
    await expect(
      page.getByRole("heading", { name: "We can't find that booking" })
    ).toBeVisible();
  }
  for (const token of ["B".repeat(32), "nope"]) {
    await page.goto(`/thank-you/${token}`);
    await expect(
      page.getByRole("heading", { name: "Page not found" })
    ).toBeVisible();
  }
});

test("E2E-07 double-clicking Cancel cancels once and emails once", async ({
  page,
}) => {
  const booking = await seedBooking({
    booking_date: openDate(3),
    customer_email: "dbl@example.com",
  });
  await page.goto(`/cancel/${booking.cancellation_token}`);
  await cancelButton(page).dblclick();
  await expect(
    page.getByRole("heading", { name: "Booking cancelled" })
  ).toBeVisible();
  expect(await outbox.to("dbl@example.com")).toHaveLength(1);
  expect(await outbox.to(process.env.ADMIN_EMAIL!)).toHaveLength(1);
});

test("E2E-07 cancelling frees the day for someone else", async ({ page }) => {
  const day = openDate(2);
  const first = await seedBooking({ booking_date: day });
  await seedBooking({ booking_date: day });
  await page.goto(`/cancel/${first.cancellation_token}`);
  await cancelButton(page).click();
  await expect(
    page.getByRole("heading", { name: "Booking cancelled" })
  ).toBeVisible();
  const { error } = await db()
    .from("bookings")
    .insert({
      ...(await seedBooking({ booking_date: openDate(9) })),
      id: undefined,
      cancellation_token: "z".repeat(32),
      customer_email: "other@example.com",
      booking_date: day,
    });
  expect(error).toBeNull();
});
