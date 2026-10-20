import { beforeEach, describe, expect, it } from "vitest";
import { getTestDb, truncateAll } from "../setup/db";
import {
  anonDb,
  bookingRow,
  insertBlock,
  insertBooking,
  setStatus,
} from "../helpers/db-rows";

// ADR-0001: booking rules are enforced by Postgres, so they hold for every
// writer and under concurrency. Custom SQLSTATEs the app can map to messages:
//   CF001 date is full     CF002 date is a Busy day
//   CF003 date has active bookings (cannot become a Busy day)
//   CF004 illegal status change
const DATE = "2026-11-05";

beforeEach(truncateAll);

describe("DB-01 status", () => {
  it("rejects a status outside active, completed, cancelled", async () => {
    const { error } = await insertBooking({ status: "pending" });
    expect(error?.code).toBe("23514");
  });
});

describe("DB-02 final statuses never change", () => {
  it.each([
    ["completed", "active"],
    ["completed", "cancelled"],
    ["cancelled", "active"],
    ["cancelled", "completed"],
  ])("%s -> %s is rejected", async (from, to) => {
    const { data } = await insertBooking({ status: from });
    const { error } = await setStatus(data!.id, to);
    expect(error?.code).toBe("CF004");
    const after = await getTestDb()
      .from("bookings")
      .select("status")
      .eq("id", data!.id)
      .single();
    expect(after.data?.status).toBe(from);
  });

  it.each(["completed", "cancelled"])("active -> %s is allowed", async (to) => {
    const { data } = await insertBooking();
    const { error } = await setStatus(data!.id, to);
    expect(error).toBeNull();
  });

  it("editing other fields of a final booking is allowed", async () => {
    const { data } = await insertBooking({ status: "completed" });
    const { error } = await getTestDb()
      .from("bookings")
      .update({ additional_notes: "paid in cash" })
      .eq("id", data!.id);
    expect(error).toBeNull();
  });
});

describe("DB-03 capacity of two active bookings per date", () => {
  it("accepts two, rejects the third", async () => {
    expect((await insertBooking()).error).toBeNull();
    expect((await insertBooking()).error).toBeNull();
    const third = await insertBooking();
    expect(third.error?.code).toBe("CF001");
  });

  it("other dates are unaffected", async () => {
    await insertBooking();
    await insertBooking();
    expect(
      (await insertBooking({ booking_date: "2026-11-06" })).error
    ).toBeNull();
  });

  it("cancelled and completed bookings do not count", async () => {
    await insertBooking({ status: "cancelled" });
    await insertBooking({ status: "completed" });
    expect((await insertBooking()).error).toBeNull();
    expect((await insertBooking()).error).toBeNull();
    expect((await insertBooking()).error?.code).toBe("CF001");
  });

  it("a freed slot can be taken again", async () => {
    const first = await insertBooking();
    await insertBooking();
    await setStatus(first.data!.id, "cancelled");
    expect((await insertBooking()).error).toBeNull();
  });

  it("moving a booking onto a full date is rejected", async () => {
    await insertBooking();
    await insertBooking();
    const other = await insertBooking({ booking_date: "2026-11-06" });
    const { error } = await getTestDb()
      .from("bookings")
      .update({ booking_date: DATE })
      .eq("id", other.data!.id);
    expect(error?.code).toBe("CF001");
  });

  it("10 parallel inserts into an empty date create exactly two", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => insertBooking())
    );
    expect(results.filter((r) => !r.error)).toHaveLength(2);
    expect(results.filter((r) => r.error?.code === "CF001")).toHaveLength(8);
    const { count } = await getTestDb()
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("booking_date", DATE);
    expect(count).toBe(2);
  });

  it("10 parallel inserts with one slot left create exactly one more", async () => {
    await insertBooking();
    const results = await Promise.all(
      Array.from({ length: 10 }, () => insertBooking())
    );
    expect(results.filter((r) => !r.error)).toHaveLength(1);
  });
});

describe("DB-04 busy days and bookings exclude each other", () => {
  it("an active booking on a busy day is rejected", async () => {
    await insertBlock(DATE);
    expect((await insertBooking()).error?.code).toBe("CF002");
  });

  it("a busy day on a date with an active booking is rejected", async () => {
    await insertBooking();
    expect((await insertBlock(DATE)).error?.code).toBe("CF003");
  });

  it("cancelled or completed bookings do not stop a busy day", async () => {
    await insertBooking({ status: "cancelled" });
    await insertBooking({ status: "completed" });
    expect((await insertBlock(DATE)).error).toBeNull();
  });

  it("removing the busy day reopens the date", async () => {
    const block = await insertBlock(DATE);
    await getTestDb()
      .from("manual_day_blocks")
      .delete()
      .eq("id", block.data!.id);
    expect((await insertBooking()).error).toBeNull();
  });

  it("a booking and a busy day racing never both succeed", async () => {
    for (let round = 0; round < 15; round++) {
      await truncateAll();
      const [booking, block] = await Promise.all([
        insertBooking(),
        insertBlock(DATE),
      ]);
      expect(
        Boolean(!booking.error) && Boolean(!block.error),
        `round ${round}`
      ).toBe(false);
      const blocks = await getTestDb()
        .from("manual_day_blocks")
        .select("id")
        .eq("booking_date", DATE);
      const active = await getTestDb()
        .from("bookings")
        .select("id")
        .eq("booking_date", DATE)
        .eq("status", "active");
      expect(
        blocks.data!.length > 0 && active.data!.length > 0,
        `round ${round}`
      ).toBe(false);
    }
  });
});

describe("DB-05 one active booking per email per date", () => {
  it.each([
    ["same", "anna@example.com", "anna@example.com"],
    ["different case", "anna@example.com", "ANNA@Example.com"],
    ["surrounding spaces", "anna@example.com", "  anna@example.com "],
  ])("%s email is rejected", async (_label, first, second) => {
    await insertBooking({ customer_email: first });
    const { error } = await insertBooking({ customer_email: second });
    expect(error?.code).toBe("23505");
  });

  it("the same email on another date is fine", async () => {
    await insertBooking({ customer_email: "anna@example.com" });
    const { error } = await insertBooking({
      customer_email: "anna@example.com",
      booking_date: "2026-11-06",
    });
    expect(error).toBeNull();
  });

  it("a cancelled booking does not block rebooking the same date", async () => {
    const first = await insertBooking({ customer_email: "anna@example.com" });
    await setStatus(first.data!.id, "cancelled");
    expect(
      (await insertBooking({ customer_email: "anna@example.com" })).error
    ).toBeNull();
  });

  it("5 parallel identical submits create exactly one booking", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        insertBooking({ customer_email: "anna@example.com" })
      )
    );
    expect(results.filter((r) => !r.error)).toHaveLength(1);
  });
});

describe("DB-06 uniqueness", () => {
  it("a duplicate cancellation token is rejected", async () => {
    await insertBooking({ cancellation_token: "same-token" });
    const { error } = await insertBooking({
      cancellation_token: "same-token",
      booking_date: "2026-11-06",
    });
    expect(error?.code).toBe("23505");
  });

  it("a duplicate busy day is rejected", async () => {
    await insertBlock(DATE);
    expect((await insertBlock(DATE)).error?.code).toBe("23505");
  });
});

describe("DB-07 timestamps", () => {
  it("updated_at moves forward on update", async () => {
    const { data } = await insertBooking();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const { data: after } = await getTestDb()
      .from("bookings")
      .update({ additional_notes: "changed" })
      .eq("id", data!.id)
      .select()
      .single();
    expect(new Date(after!.updated_at).getTime()).toBeGreaterThan(
      new Date(data!.updated_at).getTime()
    );
  });
});

describe("DB-09 estimate columns hold whole, non-negative cents", () => {
  it.each([
    "travel_fee_cents",
    "estimated_subtotal_cents",
    "gst_cents",
    "estimated_total_cents",
  ])(
    "%s rejects negatives and fractions, accepts zero and a normal amount",
    async (column) => {
      expect((await insertBooking({ [column]: -1 })).error).not.toBeNull();
      expect(
        (await insertBooking({ [column]: 1.5, booking_date: "2026-11-06" }))
          .error
      ).not.toBeNull();
      expect(
        (await insertBooking({ [column]: 0, booking_date: "2026-11-07" })).error
      ).toBeNull();
      expect(
        (await insertBooking({ [column]: 46250, booking_date: "2026-11-09" }))
          .error
      ).toBeNull();
    }
  );

  it("city must be one of the six known cities", async () => {
    for (const city of [
      "calgary",
      "airdrie",
      "cochrane",
      "chestermere",
      "okotoks",
      "strathmore",
    ]) {
      await truncateAll();
      expect((await insertBooking({ city })).error, city).toBeNull();
    }
    expect((await insertBooking({ city: "toronto" })).error?.code).toBe(
      "23514"
    );
    expect((await insertBooking({ city: "Calgary" })).error?.code).toBe(
      "23514"
    );
  });
});

describe("every booking carries its estimate in whole cents", () => {
  it.each([
    "travel_fee_cents",
    "estimated_subtotal_cents",
    "gst_cents",
    "estimated_total_cents",
  ])("%s cannot be left out", async (column) => {
    const { error } = await insertBooking({ [column]: null });
    expect(error?.code).toBe("23502");
  });

  it("the old dollars column is gone", async () => {
    const { error } = await getTestDb()
      .from("bookings")
      .select("estimated_subtotal")
      .limit(1);
    expect(error).not.toBeNull();
    const insert = await insertBooking({ estimated_subtotal: 180 });
    expect(insert.error).not.toBeNull();
  });
});

describe("AB-11 the public anon key cannot touch customer data", () => {
  it("cannot read bookings", async () => {
    await insertBooking();
    const { data } = await anonDb().from("bookings").select("*");
    expect(data ?? []).toHaveLength(0);
  });

  it("cannot read busy days", async () => {
    await insertBlock(DATE);
    const { data } = await anonDb().from("manual_day_blocks").select("*");
    expect(data ?? []).toHaveLength(0);
  });

  it("cannot insert, update or delete bookings", async () => {
    const { data } = await insertBooking();
    const anon = anonDb();
    expect(
      (
        await anon
          .from("bookings")
          .insert(bookingRow({ booking_date: "2026-11-06" }))
      ).error
    ).not.toBeNull();
    await anon
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", data!.id);
    await anon.from("bookings").delete().eq("id", data!.id);
    const after = await getTestDb()
      .from("bookings")
      .select("status")
      .eq("id", data!.id)
      .single();
    expect(after.data?.status).toBe("active");
  });

  it("cannot write busy days or keepalive rows", async () => {
    const anon = anonDb();
    expect(
      (await anon.from("manual_day_blocks").insert({ booking_date: DATE }))
        .error
    ).not.toBeNull();
    expect((await anon.from("keepalive").insert({})).error).not.toBeNull();
  });
});
