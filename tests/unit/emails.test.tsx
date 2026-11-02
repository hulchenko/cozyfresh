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

const groupTitles = (html: string) =>
  ["Visit", "Cleaning", "Instructions", "Estimate"].map((title) =>
    html.indexOf(`>${title}<`)
  );

describe("EM-06 the instructions", () => {
  it("puts parking and access on two lines of one Arrival row, and the notes in their own row", async () => {
    const html = await render(
      BookingConfirmationEmail({
        booking: makeBookingRow({
          parking_instructions: "Visitor stall",
          access_details: "7214",
          additional_notes: "Focus on the kitchen",
        }),
        cancellationUrl: CANCEL_URL,
      })
    );
    expect(html).toContain("Arrival");
    expect(html).toMatch(/Parking: Visitor stall<br\/?>Access: 7214/);
    expect(html).toContain("Notes");
    expect(html).toContain("Focus on the kitchen");
    expect(html).not.toMatch(/text-decoration:\s*underline/);
  });

  it("has no Instructions group when nothing was written", async () => {
    const html = await render(
      BookingConfirmationEmail({
        booking: makeBookingRow(),
        cancellationUrl: CANCEL_URL,
      })
    );
    expect(html).not.toContain(">Instructions<");
    expect(html).not.toContain("Arrival");
  });

  it("never shows the stored visit line as a note", async () => {
    const html = await render(
      BookingConfirmationEmail({
        booking: makeBookingRow({
          frequency: "monthly",
          additional_notes:
            "Would like regular visits: monthly. Gate code 1234",
        }),
        cancellationUrl: CANCEL_URL,
      })
    );
    expect(html).not.toContain("Would like regular visits");
    expect(html).toContain("Gate code 1234");
    expect(html).toContain("Monthly");
  });
});

describe("EM-13 one layout for both emails, with nothing listed twice", () => {
  const row = () =>
    makeBookingRow({ main_floor: ["kitchen"], parking_instructions: "P12" });
  const customerHtml = () =>
    render(
      BookingConfirmationEmail({ booking: row(), cancellationUrl: CANCEL_URL })
    );
  const cleanerHtml = () =>
    render(AdminBookingNotification({ booking: row() }));

  it.each([
    ["customer", customerHtml],
    ["cleaner", cleanerHtml],
  ])("the %s email has the groups in order", async (_who, html) => {
    const found = groupTitles(await html());
    expect(found.every((at) => at > -1)).toBe(true);
    expect([...found].sort((a, b) => a - b)).toEqual(found);
  });

  it.each([
    ["customer", customerHtml],
    ["cleaner", cleanerHtml],
  ])("the %s email lists the rooms and the size once", async (_who, html) => {
    const body = await html();
    expect(body.match(/2 bedrooms/g)).toHaveLength(1);
    expect(body.match(/Under 1,200 sq ft/g)).toHaveLength(1);
    expect(body).not.toMatch(/Service list|Duration|Property/);
  });

  it("the date and address are rows of the Visit group, not a separate box", async () => {
    for (const html of [await customerHtml(), await cleanerHtml()]) {
      expect(html).toContain("Date");
      expect(html).toContain("Thursday, November 5, 2026");
      expect(html).toContain("123 Main St SW");
      expect(html).not.toMatch(/border-left:\s*4px/);
    }
  });

  it("the cleaner email adds the customer's name, email and phone above the visit", async () => {
    const html = await cleanerHtml();
    expect(html).toContain(">Customer<");
    expect(html).toContain("mailto:anna@example.com");
    expect(html).toContain("tel:");
    expect(html.indexOf(">Customer<")).toBeLessThan(html.indexOf(">Visit<"));
    expect(await customerHtml()).not.toContain(">Customer<");
  });

  it("the estimate is one strip, with no 'included' on the travel fee", async () => {
    for (const html of [await customerHtml(), await cleanerHtml()]) {
      for (const label of ["Before GST", "Travel fee", "GST (5%)", "Total"]) {
        expect(html, label).toContain(label);
      }
      expect(html).not.toMatch(/included/i);
      expect(html).toContain("About 3 h 15 min");
    }
  });
});

describe("EM-14 the reminder shows the date and address as Visit rows", () => {
  it("has the two rows, no repeat row and no coloured box", async () => {
    const html = await render(
      ReminderEmail({
        booking: makeBookingRow({ frequency: "weekly" }),
        cancellationUrl: CANCEL_URL,
      })
    );
    expect(html).toContain(">Visit<");
    expect(html).toContain("Thursday, November 5, 2026");
    expect(html).toContain("123 Main St SW");
    expect(html).not.toContain("Repeat");
    expect(html).not.toMatch(/border-left:\s*4px/);
    expect(html).toContain("A few things that help");
  });
});

describe("EM-09 the cleaner sees the repeat choice in the Visit group", () => {
  it("shows a repeat booking once, in bold", async () => {
    const html = await render(
      AdminBookingNotification({
        booking: makeBookingRow({
          frequency: "biweekly",
          additional_notes: "Would like regular visits: every 2 weeks.",
        }),
      })
    );
    expect(html).toMatch(/Repeat<[\s\S]*?<strong[^>]*>Every 2 weeks<\/strong>/);
    expect(html.match(/Every 2 weeks/g)).toHaveLength(1);
    expect(html).not.toContain("Would like regular visits");
  });

  it("says 'Just this once' for a single visit", async () => {
    const html = await render(
      AdminBookingNotification({ booking: makeBookingRow() })
    );
    expect(html).toContain("Just this once");
    expect(html).not.toContain("Every 2 weeks");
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
    ["emptied", "Fridge (emptied out)"],
    ["full", "Fridge (full)"],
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
      "All areas",
    ],
    [["pantry", "kitchen"], "Kitchen, Pantry"],
    [["entrance-hallways"], "Entrance and hallways"],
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

describe("EM-12 both emails give the custom service and its time", () => {
  const templates = (booking: ReturnType<typeof makeBookingRow>) => [
    AdminBookingNotification({ booking }),
    BookingConfirmationEmail({ booking, cancellationUrl: CANCEL_URL }),
  ];

  it.each([
    [120, "2 h"],
    [45, "45 min"],
    [90, "1 h 30 min"],
  ])("%i minutes reads %s", async (custom_service_minutes, time) => {
    const booking = makeBookingRow({
      custom_service_description: "Bag up the garbage and take it out",
      custom_service_minutes,
    });
    for (const email of templates(booking)) {
      const html = await render(email);
      expect(html).toContain(">Custom<");
      expect(html).toContain(`Bag up the garbage and take it out (${time})`);
    }
  });

  it("shows the description as text, never as markup", async () => {
    const booking = makeBookingRow({
      custom_service_description: "<script>alert(1)</script>",
      custom_service_minutes: 30,
    });
    for (const email of templates(booking)) {
      const html = await render(email);
      expect(html).not.toContain("<script>");
      expect(html).toContain("&lt;script&gt;");
    }
  });

  it("says nothing when there is no custom service", async () => {
    for (const email of templates(makeBookingRow())) {
      expect(await render(email)).not.toMatch(/>Custom</);
    }
  });
});
