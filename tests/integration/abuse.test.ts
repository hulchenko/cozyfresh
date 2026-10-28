import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { submitBooking } from "@/actions/booking";
import { cancelBookingByToken } from "@/actions/cancel-booking";
import { sendContactMessage } from "@/actions/contact";
import { cancelBookingAction, completeBookingAction } from "@/actions/admin";
import { GET as reminders } from "@/app/api/cron/reminders/route";
import { createBooking } from "@/lib/booking-creator";
import { getUnavailableDates } from "@/lib/booking-service";
import { authConfig } from "@/lib/auth.config";
import { getServerSupabaseClient } from "@/lib/supabase-client";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import { resetEmails, sentEmails } from "../setup/fake-resend";
import { insertBooking } from "../helpers/db-rows";
import { makeSubmission, type Overrides } from "../helpers/fixtures";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({ user: { name: "Admin" } }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("@/lib/supabase-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase-client")>();
  return {
    ...actual,
    getServerSupabaseClient: vi.fn(actual.getServerSupabaseClient),
  };
});

const MEGABYTE = "x".repeat(1_000_000);
let n = 0;
const sub = (overrides: Overrides = {}) => {
  n += 1;
  return makeSubmission({
    email: `abuse${n}@example.com`,
    phone: `403555${String(2000 + n)}`,
    ...overrides,
  });
};
const bookings = async () =>
  (await getTestDb().from("bookings").select("*")).data!;
const goDown = () =>
  vi.mocked(getServerSupabaseClient).mockImplementation(() => {
    throw new Error("connect ECONNREFUSED 127.0.0.1:5432");
  });

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  freezeClock();
});
afterEach(() => {
  unfreezeClock();
  vi.mocked(getServerSupabaseClient).mockReset();
});

describe("AB-02 oversized input is turned away before storage or email", () => {
  it.each([
    "name",
    "address",
    "parking",
    "accessDetails",
    "additionalNotes",
    "email",
    "phone",
  ])("a 1 MB booking %s", async (field) => {
    const result = await createBooking(sub({ [field]: MEGABYTE }) as never);
    expect(result).toMatchObject({ success: false, status: 400 });
    expect(await bookings()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });

  it("a 1 MB contact message", async () => {
    const data = new FormData();
    data.set("name", "Anna");
    data.set("email", "anna@example.com");
    data.set("message", MEGABYTE);
    expect((await sendContactMessage({ status: "idle" }, data)).status).toBe(
      "error"
    );
    expect(sentEmails).toHaveLength(0);
    expect(
      (await getTestDb().from("rate_limit_hits").select("id")).data
    ).toHaveLength(0);
  });

  it("a 1 MB cancellation token", async () => {
    expect(await cancelBookingByToken(MEGABYTE)).toEqual({
      status: "error",
      reason: "not_found",
    });
  });

  it("a 1 MB admin login", async () => {
    const provider = authConfig.providers[0] as unknown as {
      options?: { authorize?: (c: unknown) => Promise<unknown> };
      authorize: (c: unknown) => Promise<unknown>;
    };
    const authorize = provider.options?.authorize ?? provider.authorize;
    expect(
      await authorize({ username: MEGABYTE, password: MEGABYTE })
    ).toBeNull();
  });
});

describe("AB-04 database metacharacters are just text", () => {
  it("are stored literally and the tables survive", async () => {
    const nasty = `Robert'); DROP TABLE bookings;--`;
    const result = await createBooking(
      sub({
        name: nasty,
        address: `1 ${nasty} Street`,
        additionalNotes: nasty,
        parking: "%_\\",
      }) as never
    );
    expect(result.success).toBe(true);
    const [row] = await bookings();
    expect(row.customer_name).toBe(nasty);
    expect(row.additional_notes).toContain(nasty);
    expect(row.parking_instructions).toBe("%_\\");
  });
});

describe("AB-08 when the database is unreachable", () => {
  it("booking shows a friendly error and sends nothing", async () => {
    goDown();
    const result = await submitBooking(sub() as never);
    expect(result).toEqual({ error: expect.stringMatching(/try again/i) });
    expect(sentEmails).toHaveLength(0);
  });

  it("cancelling reports a failure instead of crashing", async () => {
    goDown();
    expect(await cancelBookingByToken("A".repeat(32))).toEqual({
      status: "error",
      reason: "failed",
    });
  });

  it("the contact form reports an error and sends nothing", async () => {
    goDown();
    const data = new FormData();
    data.set("name", "Anna");
    data.set("email", "anna@example.com");
    data.set("message", "Do you clean condos downtown?");
    expect((await sendContactMessage({ status: "idle" }, data)).status).toBe(
      "error"
    );
    expect(sentEmails).toHaveLength(0);
  });

  it("admin actions return errors instead of throwing", async () => {
    const booking = (await insertBooking()).data!;
    goDown();
    expect((await completeBookingAction(booking.id)).error).toBeTruthy();
    expect((await cancelBookingAction(booking.id)).error).toBeTruthy();
  });

  it("the reminder cron answers 500 and sends nothing", async () => {
    goDown();
    const res = await reminders(
      new NextRequest("http://localhost/api/cron/reminders", {
        headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    expect(res.status).toBe(500);
    expect(sentEmails).toHaveLength(0);
  });

  it("unavailable dates fail loudly so the booking page can fall back", async () => {
    goDown();
    await expect(getUnavailableDates()).rejects.toThrow();
  });
});
