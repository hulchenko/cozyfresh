import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/components";
import { NextRequest } from "next/server";
import * as remindersRoute from "@/app/api/cron/reminders/route";
import { GET as reminders } from "@/app/api/cron/reminders/route";
import { GET as keepalive } from "@/app/api/cron/keepalive/route";
import * as bookingStore from "@/lib/booking-store";
import { getServerSupabaseClient } from "@/lib/supabase-client";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import {
  emailsTo,
  failFor,
  resetEmails,
  sentEmails,
} from "../setup/fake-resend";
import { insertBooking, type Row } from "../helpers/db-rows";

vi.mock("@/lib/booking-store", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/booking-store")>();
  return {
    ...actual,
    getTomorrowBooking: vi.fn(actual.getTomorrowBooking),
    releaseReminder: vi.fn(actual.releaseReminder),
  };
});
vi.mock("@/lib/supabase-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase-client")>();
  return {
    ...actual,
    getServerSupabaseClient: vi.fn(actual.getServerSupabaseClient),
  };
});

const SECRET = process.env.CRON_SECRET!;
// The cron fires at 09:00 UTC, which is 03:00 in Edmonton. Booked day: Nov 4.
const CRON_TIME = "2026-11-03T09:00:00Z";
const TOMORROW = "2026-11-04";

const call = (
  handler: (request: NextRequest) => Promise<Response>,
  path: string,
  authorization: string | null = null
) =>
  handler(
    new NextRequest(`http://localhost${path}`, {
      headers: authorization === null ? {} : { authorization },
    })
  );
const runReminders = (authorization: string | null = `Bearer ${SECRET}`) =>
  call(reminders, "/api/cron/reminders", authorization);

const seed = async (overrides: Row = {}) =>
  (await insertBooking({ booking_date: TOMORROW, ...overrides })).data!;
const row = async (id: string) =>
  (await getTestDb().from("bookings").select("*").eq("id", id).single()).data!;

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  freezeClock(CRON_TIME);
});
afterEach(() => {
  unfreezeClock();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("CR-01 / CR-02 who may call the cron routes", () => {
  it.each([
    ["no header", null],
    ["wrong secret", "Bearer nope"],
    ["no secret", "Bearer"],
    ["no secret with space", "Bearer "],
    ["wrong scheme", `Basic ${SECRET}`],
    ["lowercase scheme", `bearer ${SECRET}`],
    ["the secret alone", SECRET],
    ["secret with a suffix", `Bearer ${SECRET}x`],
  ])("reminders: %s gets 401 and does no work", async (_label, header) => {
    const booking = await seed();
    const res = await runReminders(header);
    expect(res.status).toBe(401);
    expect(sentEmails).toHaveLength(0);
    expect((await row(booking.id)).reminder_sent_at).toBeNull();
  });

  it.each([
    ["unset", undefined, "Bearer undefined"],
    ["empty", "", "Bearer "],
    ["empty with no header", "", null],
  ])(
    "CR-02 with CRON_SECRET %s, the header %j is refused",
    async (_label, secret, header) => {
      if (secret === undefined) vi.stubEnv("CRON_SECRET", undefined as never);
      else vi.stubEnv("CRON_SECRET", secret);
      const booking = await seed();
      expect(
        (await call(reminders, "/api/cron/reminders", header)).status
      ).toBe(401);
      expect(
        (await call(keepalive, "/api/cron/keepalive", header)).status
      ).toBe(401);
      expect(sentEmails).toHaveLength(0);
      expect((await row(booking.id)).reminder_sent_at).toBeNull();
      expect(
        (await getTestDb().from("keepalive").select("id")).data
      ).toHaveLength(0);
    }
  );

  it("CR-13 only GET is exposed", () => {
    expect(
      Object.keys(remindersRoute).filter((k) =>
        /^(POST|PUT|PATCH|DELETE)$/.test(k)
      )
    ).toEqual([]);
  });
});

describe("CR-03 / CR-09 sending reminders", () => {
  it("emails tomorrow's active booking once and records it", async () => {
    const booking = await seed({ customer_email: "anna@example.com" });
    const res = await runReminders();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, result: "sent" });

    const [email] = emailsTo("anna@example.com");
    expect(email.subject).toBe("Your CozyFresh cleaning is tomorrow");
    expect(sentEmails).toHaveLength(1);
    expect((await row(booking.id)).reminder_sent_at).not.toBeNull();
  });

  it("CR-11 the reminder links to that booking's cancel page", async () => {
    const booking = await seed({ customer_email: "anna@example.com" });
    await runReminders();
    const html = await render(emailsTo("anna@example.com")[0].react as never);
    expect(html).toContain(`/cancel/${booking.cancellation_token}`);
  });

  it("CR-09 with nothing to send it still succeeds", async () => {
    const res = await runReminders();
    expect(await res.json()).toEqual({ success: true, result: "none" });
  });
});

describe("CR-04 never twice", () => {
  it("running it again sends nothing more", async () => {
    await seed({ customer_email: "anna@example.com" });
    await runReminders();
    const second = await runReminders();
    expect(await second.json()).toEqual({ success: true, result: "none" });
    expect(sentEmails).toHaveLength(1);
  });

  it("two runs at the same moment send once", async () => {
    await seed({ customer_email: "anna@example.com" });
    await Promise.all([runReminders(), runReminders(), runReminders()]);
    expect(emailsTo("anna@example.com")).toHaveLength(1);
  });
});

describe("CR-05 / CR-06 a failed send is retried next run", () => {
  it("is not marked as sent and goes out on the next run", async () => {
    const booking = await seed({ customer_email: "anna@example.com" });
    failFor("anna@example.com");
    const first = await (await runReminders()).json();
    expect(first).toEqual({ success: true, result: "failed" });
    expect((await row(booking.id)).reminder_sent_at).toBeNull();

    resetEmails();
    const second = await (await runReminders()).json();
    expect(second).toEqual({ success: true, result: "sent" });
    expect((await row(booking.id)).reminder_sent_at).not.toBeNull();
  });
});

describe("CR-07 who gets a reminder", () => {
  it.each([
    ["cancelled", TOMORROW, { status: "cancelled" }],
    ["completed", TOMORROW, { status: "completed" }],
    ["today's", "2026-11-03", {}],
    ["the day after tomorrow's", "2026-11-05", {}],
    ["yesterday's", "2026-11-02", {}],
  ])("not for a %s booking", async (_label, booking_date, extra) => {
    await seed({ booking_date, ...extra });
    expect(await (await runReminders()).json()).toEqual({
      success: true,
      result: "none",
    });
    expect(sentEmails).toHaveLength(0);
  });
});

describe("CR-08 'tomorrow' follows the Edmonton calendar", () => {
  it.each([
    [
      "03:00 on the 3rd (the cron)",
      "2026-11-03T09:00:00Z",
      "2026-11-04",
      "sent",
    ],
    ["23:59 on the 3rd", "2026-11-04T05:59:00Z", "2026-11-04", "sent"],
    ["00:00 on the 4th", "2026-11-04T06:00:00Z", "2026-11-04", "none"],
    [
      "00:00 on the 4th, for the 5th",
      "2026-11-04T06:00:00Z",
      "2026-11-05",
      "sent",
    ],
  ])("%s", async (_label, now, bookingDate, expected) => {
    freezeClock(now);
    await seed({ booking_date: bookingDate });
    expect((await (await runReminders()).json()).result).toBe(expected);
  });
});

describe("CR-10 storage trouble", () => {
  it("a database error is a 500 and sends nothing", async () => {
    vi.mocked(bookingStore.getTomorrowBooking).mockRejectedValueOnce(
      new Error("db down")
    );
    const res = await runReminders();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to send reminders" });
    expect(sentEmails).toHaveLength(0);
  });

  it("a failed send whose claim cannot be given back still answers 'failed'", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const booking = await seed({ customer_email: "anna@example.com" });
    failFor("anna@example.com");
    vi.mocked(bookingStore.releaseReminder).mockRejectedValueOnce(
      new Error("db down")
    );

    const res = await runReminders();

    expect(await res.json()).toEqual({ success: true, result: "failed" });
    expect((await row(booking.id)).reminder_sent_at).not.toBeNull();
  });
});

describe("CR-12 keepalive", () => {
  it("an authorised call adds one row", async () => {
    const res = await call(
      keepalive,
      "/api/cron/keepalive",
      `Bearer ${SECRET}`
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(
      (await getTestDb().from("keepalive").select("id")).data
    ).toHaveLength(1);
  });

  it("an unauthorised call adds nothing", async () => {
    expect(
      (await call(keepalive, "/api/cron/keepalive", "Bearer nope")).status
    ).toBe(401);
    expect((await call(keepalive, "/api/cron/keepalive")).status).toBe(401);
    expect(
      (await getTestDb().from("keepalive").select("id")).data
    ).toHaveLength(0);
  });

  const runKeepalive = () =>
    call(keepalive, "/api/cron/keepalive", `Bearer ${SECRET}`);

  it("a rejected insert is a 500 with the database message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getServerSupabaseClient).mockReturnValueOnce({
      from: () => ({
        insert: async () => ({ error: { message: "relation is read-only" } }),
      }),
    } as never);

    const res = await runKeepalive();

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "relation is read-only" });
  });

  it("an unreachable database is a 500 with a generic message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getServerSupabaseClient).mockImplementationOnce(() => {
      throw new Error("connect ECONNREFUSED 127.0.0.1:5432");
    });

    const res = await runKeepalive();

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to run keepalive" });
  });
});
