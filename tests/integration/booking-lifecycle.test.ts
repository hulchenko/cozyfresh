import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cancel, complete } from "@/lib/booking-lifecycle";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import { emailsTo, resetEmails, sentEmails } from "../setup/fake-resend";
import { insertBooking } from "../helpers/db-rows";

const ADMIN = process.env.ADMIN_EMAIL!;
const TOKEN = "B".repeat(32);

async function seed() {
  const { data, error } = await insertBooking({
    booking_date: "2026-11-05",
    cancellation_token: TOKEN,
    customer_email: "anna@example.com",
  });
  if (error) throw new Error(error.message);
  return data!;
}
const stored = async (id: string) =>
  (await getTestDb().from("bookings").select("*").eq("id", id).single()).data!;

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  freezeClock("2026-11-05T16:00:00Z");
});
afterEach(() => unfreezeClock());

describe("LC-01 cancelling sends the same emails whoever cancels", () => {
  it.each([
    ["customer", TOKEN, "2026-11-03T16:00:00Z"],
    ["admin", undefined, "2026-11-05T16:00:00Z"],
  ] as const)("by the %s", async (by, token, now) => {
    freezeClock(now);
    const booking = await seed();
    const result = await cancel(token ?? booking.id, { by });
    expect(result).toMatchObject({ status: "cancelled" });
    expect(emailsTo("anna@example.com")).toHaveLength(1);
    expect(emailsTo(ADMIN)).toHaveLength(1);
    expect((await stored(booking.id)).status).toBe("cancelled");
  });

  it("the admin may cancel after the day has started; the customer may not", async () => {
    const booking = await seed();
    expect(await cancel(TOKEN, { by: "customer" })).toEqual({
      status: "refused",
      reason: "too_late",
    });
    expect(sentEmails).toHaveLength(0);
    expect(await cancel(booking.id, { by: "admin" })).toMatchObject({
      status: "cancelled",
    });
  });
});

describe("LC-02 cancel and complete race", () => {
  it("exactly one of them wins", async () => {
    const booking = await seed();
    const [cancelled, completed] = await Promise.all([
      cancel(booking.id, { by: "admin" }),
      complete(booking.id),
    ]);
    const wins = [
      cancelled.status === "cancelled",
      completed.status === "completed",
    ];
    expect(wins.filter(Boolean)).toHaveLength(1);
    expect((await stored(booking.id)).status).toBe(
      wins[0] ? "cancelled" : "completed"
    );
  });

  it("two cancels send one pair of emails", async () => {
    const booking = await seed();
    const results = await Promise.all([
      cancel(booking.id, { by: "admin" }),
      cancel(booking.id, { by: "admin" }),
    ]);
    expect(results.filter((r) => r.status === "cancelled")).toHaveLength(1);
    expect(sentEmails).toHaveLength(2);
  });
});
