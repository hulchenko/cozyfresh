import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  addManualBlockAction,
  cancelBookingAction,
  completeBookingAction,
  logoutAdmin,
  removeManualBlockAction,
} from "@/actions/admin";
import { BookingCard } from "@/components/admin/BookingCard";
import { getBookingsByStatus } from "@/lib/booking-lifecycle";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import { emailsTo, resetEmails, sentEmails } from "../setup/fake-resend";
import {
  insertBlock,
  insertBooking,
  setStatus,
  type Row,
} from "../helpers/db-rows";
import { makeBookingRow } from "../helpers/fixtures";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

const ADMIN = process.env.ADMIN_EMAIL!;
const signIn = () =>
  vi
    .mocked(auth as unknown as () => Promise<unknown>)
    .mockResolvedValue({ user: { name: "Admin" } });
const signOut = () =>
  vi.mocked(auth as unknown as () => Promise<unknown>).mockResolvedValue(null);

// Frozen at the booked day itself: Thu 2026-11-05 10:00 Edmonton.
const ON_THE_DAY = "2026-11-05T16:00:00Z";
const TWO_DAYS_BEFORE = "2026-11-03T16:00:00Z";
const UNKNOWN_ID = "00000000-0000-4000-8000-0000000000ff";

const seed = async (overrides: Row = {}) =>
  (await insertBooking(overrides)).data!;
const status = async (id: string) =>
  (await getTestDb().from("bookings").select("*").eq("id", id).single()).data!;
const blocks = async () =>
  (await getTestDb().from("manual_day_blocks").select("*")).data!;

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  vi.mocked(revalidatePath).mockClear();
  signIn();
  freezeClock(ON_THE_DAY);
});
afterEach(() => unfreezeClock());

describe("AD-01 without a session nothing happens", () => {
  it.each([
    ["complete", (id: string) => completeBookingAction(id)],
    ["cancel", (id: string) => cancelBookingAction(id)],
    ["remove busy day", (id: string) => removeManualBlockAction(id)],
  ])("%s returns an error and changes nothing", async (_name, run) => {
    const booking = await seed();
    const block = (await insertBlock("2026-11-09")).data!;
    signOut();

    expect(await run(booking.id)).toEqual({ error: "Unauthorized" });
    expect(await run(block.id)).toEqual({ error: "Unauthorized" });

    expect((await status(booking.id)).status).toBe("active");
    expect(await blocks()).toHaveLength(1);
    expect(sentEmails).toHaveLength(0);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("adding a busy day returns an error and creates nothing", async () => {
    signOut();
    expect(await addManualBlockAction("2026-11-09", null)).toEqual({
      error: "Unauthorized",
    });
    expect(await blocks()).toHaveLength(0);
  });

  it("a session that has expired mid-click behaves the same", async () => {
    const booking = await seed();
    vi.mocked(auth as unknown as () => Promise<unknown>).mockResolvedValue(
      undefined
    );
    expect(await completeBookingAction(booking.id)).toEqual({
      error: "Unauthorized",
    });
  });
});

describe("AD-02 / AD-03 / AD-04 completing", () => {
  it("works on the booked day and stamps the time", async () => {
    const booking = await seed();
    expect(await completeBookingAction(booking.id)).toEqual({});
    const row = await status(booking.id);
    expect(row.status).toBe("completed");
    expect(row.completed_at).not.toBeNull();
    expect(revalidatePath).toHaveBeenCalledWith("/admin/dashboard");
  });

  it("works after the booked day", async () => {
    const booking = await seed({ booking_date: "2026-11-01" });
    expect(await completeBookingAction(booking.id)).toEqual({});
  });

  it("is refused before the booked day", async () => {
    freezeClock(TWO_DAYS_BEFORE);
    const booking = await seed();
    const result = await completeBookingAction(booking.id);
    expect(result.error).toMatch(/on or after/i);
    expect((await status(booking.id)).status).toBe("active");
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it.each(["cancelled", "completed"])(
    "is refused for a %s booking",
    async (from) => {
      const booking = await seed({ status: from });
      const result = await completeBookingAction(booking.id);
      expect(result.error).toBeTruthy();
      expect((await status(booking.id)).status).toBe(from);
    }
  );
});

describe("AD-05 / AD-06 cancelling", () => {
  it("cancels an active booking and emails both sides, even the day before", async () => {
    freezeClock("2026-11-04T20:00:00Z");
    const booking = await seed({ customer_email: "anna@example.com" });
    expect(await cancelBookingAction(booking.id)).toEqual({});
    const row = await status(booking.id);
    expect(row.status).toBe("cancelled");
    expect(row.late_cancellation).toBe(false);
    expect(emailsTo("anna@example.com")).toHaveLength(1);
    expect(emailsTo(ADMIN)).toHaveLength(1);
    expect(revalidatePath).toHaveBeenCalledWith("/admin/dashboard");
  });

  it.each(["cancelled", "completed"])(
    "refuses a %s booking, with no emails",
    async (from) => {
      const booking = await seed({ status: from });
      expect((await cancelBookingAction(booking.id)).error).toBeTruthy();
      expect((await status(booking.id)).status).toBe(from);
      expect(sentEmails).toHaveLength(0);
    }
  );

  it("refuses an unknown booking", async () => {
    expect(await cancelBookingAction(UNKNOWN_ID)).toEqual({
      error: "Booking not found",
    });
    expect(sentEmails).toHaveLength(0);
  });
});

describe("AD-07 malformed ids fail cleanly", () => {
  it.each([
    "not-a-uuid",
    "",
    "1",
    "' OR 1=1 --",
    "x".repeat(5000),
    "0".repeat(36),
  ])("%j", async (id) => {
    const booking = await seed();
    for (const run of [
      completeBookingAction,
      cancelBookingAction,
      removeManualBlockAction,
    ]) {
      const result = await run(id);
      expect(result.error, String(run.name)).toBeTruthy();
    }
    expect((await status(booking.id)).status).toBe("active");
  });
});

describe("AD-08 to AD-12 busy days", () => {
  it("AD-08 adds one for a future date and refreshes the dashboard and booking page", async () => {
    expect(await addManualBlockAction("2026-11-09", "Phone job")).toEqual({});
    expect(await blocks()).toMatchObject([
      { booking_date: "2026-11-09", note: "Phone job" },
    ]);
    expect(revalidatePath).toHaveBeenCalledWith("/admin/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/book-service");
  });

  it("AD-08 today is allowed", async () => {
    expect(await addManualBlockAction("2026-11-05", null)).toEqual({});
  });

  it("AD-09 refuses a date with an active booking", async () => {
    await seed();
    const result = await addManualBlockAction("2026-11-05", null);
    expect(result.error).toMatch(/active website booking/i);
    expect(await blocks()).toHaveLength(0);
  });

  it("AD-09 a cancelled booking does not stop it", async () => {
    await seed({ status: "cancelled" });
    expect(await addManualBlockAction("2026-11-05", null)).toEqual({});
  });

  it("AD-10 refuses a duplicate", async () => {
    await addManualBlockAction("2026-11-09", null);
    expect((await addManualBlockAction("2026-11-09", null)).error).toMatch(
      /already marked as busy/i
    );
    expect(await blocks()).toHaveLength(1);
  });

  it.each([
    ["a past date", "2026-11-04"],
    ["a Sunday", "2026-11-08"],
    ["a short format", "2026-1-1"],
    ["a US format", "11/09/2026"],
    ["empty", ""],
    ["an impossible date", "2026-02-30"],
    ["a timestamp", "2026-11-09T00:00:00Z"],
  ])("AD-11 refuses %s", async (_label, date) => {
    const result = await addManualBlockAction(date, null);
    expect(result.error).toBeTruthy();
    expect(await blocks()).toHaveLength(0);
  });

  it.each([
    ["null", null, null],
    ["empty", "", null],
    ["spaces", "   ", null],
    ["trimmed", "  Phone job ", "Phone job"],
    ["500 characters", "n".repeat(500), "n".repeat(500)],
  ])("AD-12 note %s is stored as %j", async (_label, note, expected) => {
    expect(await addManualBlockAction("2026-11-09", note)).toEqual({});
    expect((await blocks())[0].note).toBe(expected);
  });

  it("AD-12 a 501 character note is refused", async () => {
    expect(
      (await addManualBlockAction("2026-11-09", "n".repeat(501))).error
    ).toBeTruthy();
    expect(await blocks()).toHaveLength(0);
  });

  it("AD-13 removing reopens the date, and removing something already gone is harmless", async () => {
    const block = (await insertBlock("2026-11-09")).data!;
    expect(await removeManualBlockAction(block.id)).toEqual({});
    expect(await blocks()).toHaveLength(0);
    expect(
      (await insertBooking({ booking_date: "2026-11-09" })).error
    ).toBeNull();
    expect(await removeManualBlockAction(block.id)).toEqual({});
    expect(await removeManualBlockAction(UNKNOWN_ID)).toEqual({});
  });
});

describe("AD-15 complete and cancel racing", () => {
  it("exactly one wins and the emails match the winner", async () => {
    for (let round = 0; round < 8; round++) {
      await truncateAll();
      resetEmails();
      const booking = await seed();
      const [done, cancelled] = await Promise.all([
        completeBookingAction(booking.id),
        cancelBookingAction(booking.id),
      ]);
      expect(
        [done.error, cancelled.error].filter(Boolean),
        `round ${round}`
      ).toHaveLength(1);
      const row = await status(booking.id);
      expect(row.status, `round ${round}`).toBe(
        done.error ? "cancelled" : "completed"
      );
      expect(sentEmails, `round ${round}`).toHaveLength(done.error ? 2 : 0);
    }
  });
});

describe("AD-16 dashboard lists", () => {
  it("active comes soonest first; completed and cancelled newest first", async () => {
    await seed({ booking_date: "2026-11-09" });
    await seed({ booking_date: "2026-11-06" });
    const active = await getBookingsByStatus("active");
    expect(active.map((b) => b.booking_date)).toEqual([
      "2026-11-06",
      "2026-11-09",
    ]);

    const a = await seed({ booking_date: "2026-12-01" });
    const b = await seed({ booking_date: "2026-12-10" });
    await setStatus(a.id, "completed");
    await setStatus(b.id, "completed");
    const completed = await getBookingsByStatus("completed");
    expect(completed.map((x) => x.booking_date)).toEqual([
      "2026-12-10",
      "2026-12-01",
    ]);
  });

  it("an empty status returns an empty list", async () => {
    expect(await getBookingsByStatus("cancelled")).toEqual([]);
  });
});

describe("AD-17 booking card", () => {
  const html = (overrides: Row = {}) =>
    renderToStaticMarkup(<BookingCard booking={makeBookingRow(overrides)} />);

  it("shows the stored estimate in cents", () => {
    const markup = html();
    expect(markup).toContain("$462.50");
    expect(markup).not.toContain("462.5 (excl");
  });

  it("flags a booking whose emails did not go out", () => {
    expect(
      html({
        confirmation_sent_at: null,
        admin_notified_at: "2026-11-03T16:00:00Z",
      })
    ).toMatch(/customer email not sent/i);
    expect(
      html({
        confirmation_sent_at: "2026-11-03T16:00:00Z",
        admin_notified_at: null,
      })
    ).toMatch(/admin email not sent/i);
  });

  it("has no email warning when both went out", () => {
    const markup = html({
      confirmation_sent_at: "2026-11-03T16:00:00Z",
      admin_notified_at: "2026-11-03T16:00:00Z",
    });
    expect(markup).not.toMatch(/email not sent/i);
  });

  it("flags a late cancellation", () => {
    expect(html({ status: "cancelled", late_cancellation: true })).toMatch(
      /late cancellation/i
    );
    expect(html({ status: "cancelled", late_cancellation: false })).not.toMatch(
      /late cancellation/i
    );
  });

  it("shows the city", () => {
    expect(html({ city: "airdrie" })).toContain("Airdrie");
  });
});

describe("logout", () => {
  it("signs out and sends the admin home", async () => {
    await logoutAdmin();
    const { signOut: realSignOut } = await import("@/lib/auth");
    expect(realSignOut).toHaveBeenCalledWith({ redirectTo: "/" });
  });
});
