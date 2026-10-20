import { afterEach, describe, expect, it } from "vitest";
import { Resend } from "resend";
import { freezeClock, unfreezeClock } from "./clock";
import { getTestDb, truncateAll } from "./db";
import {
  emailsTo,
  failFor,
  resetEmails,
  sentEmails,
  throwFor,
} from "./fake-resend";
import { assertSafeTestEnv } from "./guard";

afterEach(() => {
  unfreezeClock();
  resetEmails();
});

describe("test infrastructure", () => {
  it("guard passes and rejects unsafe env", () => {
    expect(() => assertSafeTestEnv()).not.toThrow();
    expect(() =>
      assertSafeTestEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
        RESEND_API_KEY: "re_test_x",
      })
    ).toThrow(/non-local/);
    expect(() =>
      assertSafeTestEnv({
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        RESEND_API_KEY: "re_live",
      })
    ).toThrow(/re_test_/);
  });

  it("fake Resend records sends and fails per recipient", async () => {
    const resend = new Resend("re_test_fake");
    const ok = await resend.emails.send({
      from: "a@x.com",
      to: "ok@x.com",
      subject: "hi",
      html: "<p>hi</p>",
      replyTo: "r@x.com",
    });
    expect(ok.error).toBeNull();
    expect(ok.data?.id).toBeTruthy();
    expect(sentEmails).toHaveLength(1);
    expect(emailsTo("OK@x.com")).toHaveLength(1);

    failFor("bad@x.com");
    const bad = await resend.emails.send({
      from: "a@x.com",
      to: "bad@x.com",
      subject: "hi",
      html: "<p>hi</p>",
    });
    expect(bad.data).toBeNull();
    expect(bad.error?.message).toBeTruthy();
    expect(emailsTo("bad@x.com")).toHaveLength(0);

    throwFor("boom@x.com");
    await expect(
      resend.emails.send({
        from: "a@x.com",
        to: "boom@x.com",
        subject: "hi",
        html: "<p>hi</p>",
      })
    ).rejects.toThrow();
  });

  it("Edmonton is UTC-6 all year (Alberta Time, no clock changes)", () => {
    const hourInEdmonton = (iso: string) =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Edmonton",
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date(iso));
    for (const iso of [
      "2026-07-01T12:00:00Z",
      "2026-11-03T12:00:00Z",
      "2026-12-01T12:00:00Z",
      "2027-03-14T12:00:00Z",
    ]) {
      expect(hourInEdmonton(iso)).toBe("06");
    }
    freezeClock();
    expect(hourInEdmonton(new Date().toISOString())).toBe("10");
  });

  it("freezeClock pins Date to the given instant", () => {
    freezeClock();
    expect(new Date().toISOString()).toBe("2026-11-03T16:00:00.000Z");
    freezeClock("2026-11-04T01:00:00Z");
    expect(new Date().toISOString()).toBe("2026-11-04T01:00:00.000Z");
    unfreezeClock();
    expect(new Date().getFullYear()).toBe(new Date().getFullYear());
    expect(new Date().toISOString()).not.toBe("2026-11-04T01:00:00.000Z");
  });

  it("test db inserts and truncates", async () => {
    const db = getTestDb();
    await truncateAll();
    const { error } = await db
      .from("manual_day_blocks")
      .insert({ booking_date: "2026-11-10" });
    expect(error).toBeNull();
    const before = await db.from("manual_day_blocks").select("id");
    expect(before.data).toHaveLength(1);
    await truncateAll();
    const after = await db.from("manual_day_blocks").select("id");
    expect(after.data).toHaveLength(0);
  });
});
