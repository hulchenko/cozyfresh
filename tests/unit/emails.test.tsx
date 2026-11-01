import { afterEach, describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import type { ReactElement } from "react";
import AdminBookingNotification from "@/emails/admin-booking-notification";
import AdminCancellationNotification from "@/emails/admin-cancellation-notification";
import AdminContactNotification from "@/emails/admin-contact-notification";
import BookingConfirmationEmail from "@/emails/booking-confirmation";
import CancellationEmail from "@/emails/cancellation";
import ContactConfirmationEmail from "@/emails/contact-confirmation";
import ReminderEmail from "@/emails/reminder";
import { makeBookingRow } from "../helpers/fixtures";

const CANCEL_URL = "https://www.cozyfresh.ca/cancel/" + "T".repeat(32);
const originalTz = process.env.TZ;
afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

const maxBooking = () =>
  makeBookingRow({
    customer_name: "N".repeat(100),
    customer_address: "A".repeat(200),
    customer_phone: "4".repeat(30),
    parking_instructions: "p".repeat(500),
    access_details: "d".repeat(500),
    additional_notes: "x".repeat(500),
    windows: 50,
    blinds_windows: 50,
    staircases: 10,
    bedsheet_changes: 20,
    has_basement: true,
    has_laundry_room: true,
    fridge: "full",
    clean_oven: true,
    frequency: "weekly",
    service_type: "deep-clean",
    furniture_cleaning: {
      oneSeater: 10,
      twoSeater: 10,
      threeSeater: 10,
      chair: 20,
    },
  });

const minBooking = () =>
  makeBookingRow({ city: "calgary", travel_fee_cents: 0 });

type Template = [
  string,
  (booking: ReturnType<typeof makeBookingRow>) => ReactElement,
];

const bookingTemplates: Template[] = [
  [
    "booking-confirmation",
    (b) =>
      BookingConfirmationEmail({ booking: b, cancellationUrl: CANCEL_URL }),
  ],
  ["cancellation", (b) => CancellationEmail({ booking: b })],
  [
    "reminder",
    (b) => ReminderEmail({ booking: b, cancellationUrl: CANCEL_URL }),
  ],
  [
    "admin-booking-notification",
    (b) => AdminBookingNotification({ booking: b }),
  ],
  [
    "admin-cancellation-notification",
    (b) => AdminCancellationNotification({ booking: b }),
  ],
];

const BROKEN = /undefined|NaN|\[object Object\]|null/;

describe("EM-01 every template renders cleanly", () => {
  it.each(bookingTemplates)(
    "%s with minimum and maximum data",
    async (_name, build) => {
      for (const booking of [minBooking(), maxBooking()]) {
        const html = await render(build(booking));
        expect(html).not.toMatch(BROKEN);
      }
    }
  );

  it("contact emails render", async () => {
    const confirmation = await render(
      ContactConfirmationEmail({ name: "Anna" })
    );
    expect(confirmation).toContain("Anna");
    const admin = await render(
      AdminContactNotification({
        name: "Anna",
        email: "anna@example.com",
        phone: "",
        message: "Hello there, do you clean condos?",
      })
    );
    expect(admin).toContain("anna@example.com");
    expect(admin).not.toMatch(BROKEN);
  });
});

describe("EM-02 the estimate comes from the stored cents", () => {
  it.each([
    ["booking-confirmation", bookingTemplates[0][1]],
    ["admin-booking-notification", bookingTemplates[3][1]],
  ] as Template[])(
    "%s shows subtotal, travel fee, GST and total",
    async (_name, build) => {
      const html = await render(build(makeBookingRow()));
      for (const amount of ["$462.50", "$50.00", "$23.13", "$485.63"]) {
        expect(html, amount).toContain(amount);
      }
    }
  );

  it("a Calgary booking shows no travel fee line", async () => {
    const html = await render(
      bookingTemplates[0][1](
        makeBookingRow({
          city: "calgary",
          travel_fee_cents: 0,
          estimated_subtotal_cents: 18000,
          gst_cents: 900,
          estimated_total_cents: 18900,
        })
      )
    );
    expect(html).toContain("$189.00");
    expect(html).not.toMatch(/travel/i);
  });
});

describe("EM-03 cancel links", () => {
  it.each([bookingTemplates[0], bookingTemplates[2]])(
    "%s links to the booking's cancel URL",
    async (_name, build) => {
      const html = await render(build(makeBookingRow()));
      expect(html).toContain(CANCEL_URL);
    }
  );
});

describe("EM-04 late cancellation", () => {
  it("is marked in the admin email only when late", async () => {
    const late = await render(
      AdminCancellationNotification({
        booking: makeBookingRow({
          status: "cancelled",
          late_cancellation: true,
        }),
      })
    );
    const early = await render(
      AdminCancellationNotification({
        booking: makeBookingRow({
          status: "cancelled",
          late_cancellation: false,
        }),
      })
    );
    expect(late).toMatch(/late cancellation/i);
    expect(early).not.toMatch(/late cancellation/i);
  });
});

describe("EM-05 customer text is escaped", () => {
  const payload = `<script>alert("x")</script><img src=x onerror=alert(1)>`;

  it.each(bookingTemplates)("%s", async (_name, build) => {
    const html = await render(
      build(
        makeBookingRow({
          customer_name: payload,
          customer_address: payload,
          additional_notes: payload,
          access_details: payload,
          parking_instructions: payload,
        })
      )
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
  });

  it("contact emails", async () => {
    const admin = await render(
      AdminContactNotification({
        name: payload,
        email: "a@b.co",
        phone: payload,
        message: payload,
      })
    );
    const confirmation = await render(
      ContactConfirmationEmail({ name: payload })
    );
    for (const html of [admin, confirmation]) {
      expect(html).not.toContain("<script>");
      expect(html).not.toContain("<img src=x");
    }
  });
});

const underlined = (title: string) =>
  new RegExp(`<span[^>]*text-decoration:\\s*underline[^>]*>${title}</span>`);

describe("EM-06 instructions are one line each", () => {
  it("leaves out an empty notes line and keeps the visit preference on its own", async () => {
    const html = await render(
      BookingConfirmationEmail({
        booking: makeBookingRow({
          access_details: "7214",
          frequency: "monthly",
          additional_notes: "Would like regular visits: monthly.",
        }),
        cancellationUrl: CANCEL_URL,
      })
    );

    expect(html).toMatch(underlined("Access"));
    expect(html).toContain("7214");
    expect(html).toMatch(underlined("Would like regular visits"));
    expect(html).toMatch(/<strong[^>]*>monthly<\/strong>/);
    expect(html).not.toMatch(underlined("Notes"));
    expect(html).not.toContain("Access: 7214 ·");
    const access = html.indexOf("Access");
    const visit = html.indexOf("Would like regular visits");
    expect(html.slice(access, visit)).toMatch(/<br\s*\/?>/);
  });

  it("puts parking, access, notes, and the visit preference on separate lines", async () => {
    const html = await render(
      BookingConfirmationEmail({
        booking: makeBookingRow({
          parking_instructions: "Visitor stall",
          access_details: "7214",
          frequency: "monthly",
          additional_notes:
            "Would like regular visits: monthly. Focus on the kitchen",
        }),
        cancellationUrl: CANCEL_URL,
      })
    );

    const parking = html.indexOf("Parking");
    const access = html.indexOf("Access");
    const notes = html.indexOf("Notes");
    const visit = html.indexOf("Would like regular visits");
    expect(parking).toBeGreaterThan(-1);
    expect(parking).toBeLessThan(access);
    expect(access).toBeLessThan(notes);
    expect(notes).toBeLessThan(visit);
    for (const title of ["Parking", "Access", "Notes"]) {
      expect(html).toMatch(underlined(title));
    }
    expect(html).toContain("Visitor stall");
    expect(html).toContain("Focus on the kitchen");
    expect(html).toMatch(underlined("Would like regular visits"));
    expect(html.slice(visit)).toMatch(/<strong[^>]*>monthly<\/strong>/);
    expect(html).not.toContain("Notes: Would like");
    expect(html.slice(access, notes)).toMatch(/<br\s*\/?>/);
  });
});

describe("EM-09 the cleaner sees the repeat preference with the date", () => {
  it("shows a repeat booking in the callout, once", async () => {
    const html = await render(
      AdminBookingNotification({
        booking: makeBookingRow({
          frequency: "biweekly",
          additional_notes: "Would like regular visits: every 2 weeks.",
        }),
      })
    );
    expect(html).toContain("↻ Repeats: every 2 weeks");
    expect(html.match(/every 2 weeks/g)).toHaveLength(1);
    expect(html).not.toContain("Would like regular visits");
  });

  it("shows a single visit in the callout", async () => {
    const html = await render(
      AdminBookingNotification({ booking: makeBookingRow() })
    );
    expect(html).toContain("Single visit");
    expect(html).not.toContain("Repeats");
  });
});

describe("EM-08 every email defaults to dark text", () => {
  it.each([...bookingTemplates, ["contact-confirmation", null] as const])(
    "%s",
    async (name, build) => {
      const html =
        name === "contact-confirmation"
          ? await render(ContactConfirmationEmail({ name: "Anna" }))
          : await render(build!(makeBookingRow()));
      expect(html).toContain("body h1, body p, body td, body div");
      expect(html).toContain("color: #1f2937");
      expect(html).toContain('name="color-scheme" content="light only"');
    }
  );
});

describe("EM-07 the booking date is the stored calendar day in any server timezone", () => {
  it.each([
    "UTC",
    "America/Edmonton",
    "Pacific/Auckland",
    "America/Los_Angeles",
  ])("%s", async (tz) => {
    process.env.TZ = tz;
    for (const [, build] of bookingTemplates) {
      const html = await render(
        build(makeBookingRow({ booking_date: "2026-11-05" }))
      );
      expect(html, tz).toMatch(/November 5, 2026|Nov 5, 2026/);
      expect(html, tz).not.toMatch(/November 4|November 6|Nov 4|Nov 6/);
    }
  });
});

describe("EM-10 both emails name the fridge the way the estimate does", () => {
  it.each([
    ["emptied", "Fridge, emptied out"],
    ["full", "Fridge, full"],
  ])("a %s fridge reads %j", async (fridge, copy) => {
    const booking = makeBookingRow({ fridge });
    for (const email of [
      AdminBookingNotification({ booking }),
      BookingConfirmationEmail({ booking, cancellationUrl: CANCEL_URL }),
    ]) {
      const html = await render(email);
      expect(html).toContain(copy);
      expect(html).not.toContain("Inside fridge");
    }
  });

  it("says nothing about the fridge when there is none", async () => {
    const html = await render(
      AdminBookingNotification({ booking: makeBookingRow({ fridge: "none" }) })
    );
    expect(html).not.toMatch(/fridge/i);
  });
});

describe("EM-11 both emails say which main floor areas to clean", () => {
  const templates = (booking: ReturnType<typeof makeBookingRow>) => [
    AdminBookingNotification({ booking }),
    BookingConfirmationEmail({ booking, cancellationUrl: CANCEL_URL }),
  ];

  it.each([
    [
      ["kitchen", "living-room", "dining-room", "pantry", "entrance-hallways"],
      "Main floor: All areas",
    ],
    [["pantry", "kitchen"], "Main floor: Kitchen, Pantry"],
    [["entrance-hallways"], "Main floor: Entrance and hallways"],
  ])("%j reads %j", async (main_floor, copy) => {
    for (const email of templates(makeBookingRow({ main_floor }))) {
      expect(await render(email)).toContain(copy);
    }
  });

  it("says nothing about the main floor when none was picked", async () => {
    for (const email of templates(makeBookingRow({ main_floor: [] }))) {
      expect(await render(email)).not.toContain("Main floor");
    }
  });

  it("no longer counts kitchens", async () => {
    for (const email of templates(makeBookingRow())) {
      expect(await render(email)).not.toMatch(/kitchens/i);
    }
  });
});
