import { expect, test } from "@playwright/test";
import {
  fillBooking,
  openDate,
  outbox,
  resetWorld,
  storedBookings,
  submitBooking,
} from "./support/helpers";

test.beforeEach(resetWorld);

test("E2E-01 a customer books a regular clean from start to finish", async ({
  page,
}) => {
  const date = openDate();
  const who = await fillBooking(page, { date });
  await submitBooking(page);

  await expect(page).toHaveURL(/\/thank-you\/[\w-]{32}$/);
  await expect(
    page.getByRole("heading", { name: /request received/i })
  ).toBeVisible();
  await expect(
    page.getByText("123 Main St SW").filter({ visible: true })
  ).toBeVisible();
  await expect(
    page.getByText("$292.50 + GST").filter({ visible: true })
  ).toBeVisible();
  await expect(
    page.getByText(who.email).filter({ visible: true })
  ).toBeVisible();

  const [booking] = await storedBookings();
  expect(booking).toMatchObject({
    status: "active",
    booking_date: date,
    customer_email: who.email.toLowerCase(),
    city: "calgary",
    estimated_total_cents: 30713, // 29250 + 1463 GST
  });
  expect(await outbox.to(who.email)).toHaveLength(1);
});
