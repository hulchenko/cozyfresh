import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/components";
import { revalidatePath } from "next/cache";
import { cancelBookingByToken } from "@/actions/cancel-booking";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import {
  emailsTo,
  failFor,
  resetEmails,
  sentEmails,
} from "../setup/fake-resend";
import { insertBooking, type Row } from "../helpers/db-rows";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const ADMIN = process.env.ADMIN_EMAIL!;
const TOKEN = "A".repeat(32);

// Booked day 2026-11-05 starts at 06:00Z (Edmonton, UTC-6).
const TWO_DAYS_AHEAD = "2026-11-03T16:00:00Z";
const LATE = "2026-11-04T15:00:00Z"; // 15 hours before the day starts
const DAY_STARTS = "2026-11-05T06:00:00Z";

async function seed(overrides: Row = {}) {
  const { data, error } = await insertBooking({
    cancellation_token: TOKEN,
    customer_email: "anna@example.com",
    ...overrides,
  });
  if (error) throw new Error(error.message);
  return data!;
}

const stored = async (id: string) =>
  (await getTestDb().from("bookings").select("*").eq("id", id).single()).data!;

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  vi.mocked(revalidatePath).mockClear();
  freezeClock(TWO_DAYS_AHEAD);
});
afterEach(() => unfreezeClock());

describe("CN-01 cancelling in good time", () => {
  it("cancels, stamps the time, emails both sides and frees the slot", async () => {
    const booking = await seed();
    await insertBooking({ customer_email: "second@example.com" });

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "cancelled",
      late: false,
    });

    const row = await stored(booking.id);
    expect(row.status).toBe("cancelled");
    expect(row.cancelled_at).not.toBeNull();
    expect(row.late_cancellation).toBe(false);

    expect(emailsTo("anna@example.com")[0].subject).toMatch(/cancelled/i);
    expect(emailsTo(ADMIN)[0].subject).toMatch(/cancelled/i);
    expect(emailsTo(ADMIN)[0].subject).not.toMatch(/late/i);
    expect(sentEmails).toHaveLength(2);

    expect(
      (await insertBooking({ customer_email: "third@example.com" })).error
    ).toBeNull();
  });

  it("CN-12 leaves the customer's confirmation on screen: no page refresh is triggered", async () => {
    await seed();
    await cancelBookingByToken(TOKEN);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("CN-02 late cancellation", () => {
  it("is allowed, flagged on the booking and in the admin email", async () => {
    freezeClock(LATE);
    const booking = await seed();

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "cancelled",
      late: true,
    });

    expect((await stored(booking.id)).late_cancellation).toBe(true);
    const [notice] = emailsTo(ADMIN);
    expect(notice.subject).toMatch(/late/i);
    expect(await render(notice.react as never)).toMatch(/late cancellation/i);
  });
});

describe("CN-03 / CN-04 after the cutoff nothing changes", () => {
  it.each([
    ["the day starts", DAY_STARTS],
    ["the morning of", "2026-11-05T14:00:00Z"],
    ["after the date, still active", "2026-11-07T16:00:00Z"],
  ])("%s", async (_label, now) => {
    freezeClock(now);
    const booking = await seed();

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "error",
      reason: "too_late",
    });

    const row = await stored(booking.id);
    expect(row.status).toBe("active");
    expect(row.cancelled_at).toBeNull();
    expect(sentEmails).toHaveLength(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("CN-05 / CN-06 final bookings", () => {
  it("an already cancelled booking stays as it was, with no emails", async () => {
    const cancelledAt = "2026-11-02T10:00:00Z";
    const booking = await seed({
      status: "cancelled",
      cancelled_at: cancelledAt,
    });

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "error",
      reason: "already_cancelled",
    });

    expect(
      new Date((await stored(booking.id)).cancelled_at!).toISOString()
    ).toBe(new Date(cancelledAt).toISOString());
    expect(sentEmails).toHaveLength(0);
  });

  it("a completed booking cannot be cancelled", async () => {
    const booking = await seed({ status: "completed" });

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "error",
      reason: "completed",
    });

    expect((await stored(booking.id)).status).toBe("completed");
    expect(sentEmails).toHaveLength(0);
  });
});

describe("CN-07 tokens that match nothing", () => {
  it.each([
    ["empty", ""],
    ["one character", "a"],
    ["31 characters", "A".repeat(31)],
    ["unknown but well formed", "B".repeat(32)],
    ["10 KB", "x".repeat(10_000)],
    ["SQL", "' OR '1'='1' --"],
    ["emoji", "💥".repeat(32)],
    ["wildcards", "%".repeat(32)],
  ])("%s", async (_label, token) => {
    const booking = await seed();

    expect(await cancelBookingByToken(token)).toEqual({
      status: "error",
      reason: "not_found",
    });

    expect((await stored(booking.id)).status).toBe("active");
    expect(sentEmails).toHaveLength(0);
  });
});

describe("CN-08 simultaneous cancels", () => {
  it("five parallel cancels cancel once and email once", async () => {
    await seed();

    const results = await Promise.all(
      Array.from({ length: 5 }, () => cancelBookingByToken(TOKEN))
    );

    expect(results.filter((r) => r.status === "cancelled")).toHaveLength(1);
    for (const r of results.filter((r) => r.status === "error")) {
      expect(r).toMatchObject({ reason: "already_cancelled" });
    }
    expect(sentEmails).toHaveLength(2);
  });
});

describe("CN-09 email trouble never undoes a cancellation", () => {
  it("fails for the customer and the admin", async () => {
    const booking = await seed();
    failFor("anna@example.com");
    failFor(ADMIN);

    expect(await cancelBookingByToken(TOKEN)).toEqual({
      status: "cancelled",
      late: false,
    });

    expect((await stored(booking.id)).status).toBe("cancelled");
  });
});

describe("CN-11 a token only reaches its own booking", () => {
  it("cancelling one leaves the other active", async () => {
    const a = await seed();
    const b = await seed({
      cancellation_token: "B".repeat(32),
      customer_email: "bob@example.com",
      booking_date: "2026-11-06",
    });

    await cancelBookingByToken(TOKEN);

    expect((await stored(a.id)).status).toBe("cancelled");
    expect((await stored(b.id)).status).toBe("active");
  });
});
