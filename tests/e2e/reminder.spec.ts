import { expect, test } from "@playwright/test";
import { addDays, businessDate } from "@/lib/business-calendar";
import { db, outbox, resetWorld, seedBooking } from "./support/helpers";

test.beforeEach(resetWorld);

const cron = (
  request: import("@playwright/test").APIRequestContext,
  path: string,
  secret = process.env.CRON_SECRET
) =>
  request.get(path, {
    headers: secret ? { authorization: `Bearer ${secret}` } : {},
  });

test("E2E-14 the reminder goes out once, and its link opens the cancel page", async ({
  page,
  request,
}) => {
  const booking = await seedBooking({
    booking_date: addDays(businessDate(), 1),
    customer_email: "remind@example.com",
  });

  const first = await cron(request, "/api/cron/reminders");
  expect(first.status()).toBe(200);
  expect(await first.json()).toEqual({ success: true, result: "sent" });
  const [email] = await outbox.to("remind@example.com");
  expect(email.subject).toBe("Your CozyFresh cleaning is tomorrow");

  const again = await cron(request, "/api/cron/reminders");
  expect(await again.json()).toEqual({
    success: true,
    result: "none",
  });
  expect(await outbox.to("remind@example.com")).toHaveLength(1);

  const link = email.html.match(/href="([^"]*\/cancel\/[\w-]{32})"/)![1];
  await page.goto(new URL(link).pathname);
  await expect(
    page.getByRole("heading", { name: "Cancel this booking?" })
  ).toBeVisible();
  const row = (
    await db()
      .from("bookings")
      .select("reminder_sent_at")
      .eq("id", booking.id)
      .single()
  ).data!;
  expect(row.reminder_sent_at).not.toBeNull();
});

test("E2E-14 the cron routes refuse callers without the secret", async ({
  request,
}) => {
  await seedBooking({ booking_date: addDays(businessDate(), 1) });
  for (const path of ["/api/cron/reminders", "/api/cron/keepalive"]) {
    expect((await cron(request, path, "")).status()).toBe(401);
    expect((await cron(request, path, "wrong")).status()).toBe(401);
  }
  expect(await outbox.all()).toHaveLength(0);
  expect((await cron(request, "/api/cron/keepalive")).status()).toBe(200);
});
