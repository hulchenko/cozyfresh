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
//   CF001 date is booked   CF002 date is a Busy day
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

describe("DB-03 capacity of one active booking per date", () => {
  it("accepts one, rejects the second", async () => {
    expect((await insertBooking()).error).toBeNull();
    expect((await insertBooking()).error?.code).toBe("CF001");
  });

  it("other dates are unaffected", async () => {
    await insertBooking();
    expect(
      (await insertBooking({ booking_date: "2026-11-06" })).error
    ).toBeNull();
  });

  it("cancelled and completed bookings do not count", async () => {
    await insertBooking({ status: "cancelled" });
    await insertBooking({ status: "completed" });
    expect((await insertBooking()).error).toBeNull();
    expect((await insertBooking()).error?.code).toBe("CF001");
  });

  it("a freed date can be taken again", async () => {
    const first = await insertBooking();
    await setStatus(first.data!.id, "cancelled");
    expect((await insertBooking()).error).toBeNull();
  });

  it("moving a booking onto a booked date is rejected", async () => {
    await insertBooking();
    const other = await insertBooking({ booking_date: "2026-11-06" });
    const { error } = await getTestDb()
      .from("bookings")
      .update({ booking_date: DATE })
      .eq("id", other.data!.id);
    expect(error?.code).toBe("CF001");
  });

  it("10 parallel inserts into an empty date create exactly one", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => insertBooking())
    );
    expect(results.filter((r) => !r.error)).toHaveLength(1);
    expect(results.filter((r) => r.error?.code === "CF001")).toHaveLength(9);
    const { count } = await getTestDb()
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("booking_date", DATE);
    expect(count).toBe(1);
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
    await truncateAll();
    expect((await insertBooking({ city: "toronto" })).error?.code).toBe(
      "23514"
    );
    expect((await insertBooking({ city: "Calgary" })).error?.code).toBe(
      "23514"
    );
  });
});

describe("DB-10 frequency", () => {
  it.each(["one-time", "weekly", "biweekly", "monthly"])(
    "accepts %s",
    async (frequency) => {
      expect((await insertBooking({ frequency })).error).toBeNull();
    }
  );

  it("rejects any other value", async () => {
    for (const frequency of ["daily", "Weekly", ""]) {
      expect((await insertBooking({ frequency })).error?.code, frequency).toBe(
        "23514"
      );
    }
  });
});

describe("DB-10b start hour", () => {
  it.each([9, 10, 11])("accepts %i", async (start_hour) => {
    expect((await insertBooking({ start_hour })).error).toBeNull();
  });

  it("rejects hours outside 9 to 11", async () => {
    for (const start_hour of [8, 12]) {
      expect(
        (await insertBooking({ start_hour })).error?.code,
        `${start_hour}`
      ).toBe("23514");
    }
  });
});

describe("DB-11 fridge", () => {
  it.each(["none", "emptied", "full"])("accepts %s", async (fridge) => {
    expect((await insertBooking({ fridge })).error).toBeNull();
  });

  it("is none unless the customer asks for it", async () => {
    const { data } = await insertBooking();
    expect(data?.fridge).toBe("none");
  });

  it("rejects any other value", async () => {
    for (const fridge of ["dirty", "Full", ""]) {
      expect((await insertBooking({ fridge })).error?.code, fridge).toBe(
        "23514"
      );
    }
  });

  it("the old yes-or-no column is gone", async () => {
    const { error } = await getTestDb()
      .from("bookings")
      .select("clean_fridge")
      .limit(1);
    expect(error).not.toBeNull();
  });
});

describe("DB-12 main floor", () => {
  const whole = [
    "kitchen",
    "living-room",
    "dining-room",
    "pantry",
    "entrance-hallways",
  ];

  it.each([[[]], [["kitchen"]], [["pantry", "living-room"]], [whole]])(
    "accepts %j",
    async (main_floor) => {
      expect((await insertBooking({ main_floor })).error).toBeNull();
    }
  );

  it("is empty unless the customer picks areas", async () => {
    const { data } = await insertBooking({ main_floor: undefined });
    expect(data?.main_floor).toEqual([]);
  });

  it("rejects an area that is not on the main floor list", async () => {
    for (const main_floor of [["garage"], ["Kitchen"], ["kitchen", ""]]) {
      expect(
        (await insertBooking({ main_floor })).error?.code,
        main_floor.join()
      ).toBe("23514");
    }
  });

  it("the old kitchens count is gone", async () => {
    const { error } = await getTestDb()
      .from("bookings")
      .select("kitchens")
      .limit(1);
    expect(error).not.toBeNull();
  });
});

describe("DB-13 custom service", () => {
  it("is empty unless the customer adds one", async () => {
    const { data } = await insertBooking({
      custom_service_description: undefined,
      custom_service_minutes: undefined,
    });
    expect(data).toMatchObject({
      custom_service_description: "",
      custom_service_minutes: 0,
    });
  });

  it.each([15, 60, 480])(
    "accepts %i minutes with a description",
    async (minutes) => {
      const { error } = await insertBooking({
        custom_service_description: "Bag up the garbage",
        custom_service_minutes: minutes,
      });
      expect(error).toBeNull();
    }
  );

  it("refuses a time that is not a multiple of 15, below 0 or above 8 hours", async () => {
    for (const minutes of [10, -15, 495, 500]) {
      expect(
        (
          await insertBooking({
            custom_service_description: "Bag up the garbage",
            custom_service_minutes: minutes,
          })
        ).error?.code,
        String(minutes)
      ).toBe("23514");
    }
  });

  it("refuses a description without a time, and a time without a description", async () => {
    expect(
      (
        await insertBooking({
          custom_service_description: "Bag up the garbage",
          custom_service_minutes: 0,
        })
      ).error?.code
    ).toBe("23514");
    expect(
      (
        await insertBooking({
          custom_service_description: "",
          custom_service_minutes: 60,
        })
      ).error?.code
    ).toBe("23514");
  });

  it("refuses a description of more than 200 characters", async () => {
    const long = (
      await insertBooking({
        custom_service_description: "x".repeat(201),
        custom_service_minutes: 60,
      })
    ).error;
    expect(long?.code).toBe("23514");
    expect(
      (
        await insertBooking({
          custom_service_description: "x".repeat(200),
          custom_service_minutes: 60,
        })
      ).error
    ).toBeNull();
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
