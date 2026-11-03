import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ThankYouPage from "@/app/thank-you/[token]/page";
import { getTestDb, truncateAll } from "../setup/db";
import { insertBooking, type Row } from "../helpers/db-rows";

// The page waits for a request; there is none when a test calls it directly.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));

const TOKEN = "A".repeat(32);
const SENT = "2026-11-03T16:00:00Z";

const seed = async (overrides: Row = {}) =>
  (
    await insertBooking({
      cancellation_token: TOKEN,
      customer_name: "Anna Smith",
      customer_email: "anna@example.com",
      customer_address: "123 Main St SW",
      city: "airdrie",
      estimated_subtotal_cents: 46250,
      travel_fee_cents: 5000,
      gst_cents: 2313,
      estimated_total_cents: 48563,
      billable_hours: 3.25,
      confirmation_sent_at: SENT,
      admin_notified_at: SENT,
      ...overrides,
    })
  ).data!;

const page = async (token = TOKEN) =>
  renderToStaticMarkup(
    await ThankYouPage({ params: Promise.resolve({ token }) } as never)
  );

const notFound = async (token: string) => {
  const error = await page(token).then(
    () => null,
    (e) => e
  );
  return String(error?.digest ?? "");
};

beforeEach(truncateAll);

describe("PG-04 only a real booking gets a thank-you page", () => {
  it.each([
    ["unknown", "B".repeat(32)],
    ["empty", ""],
    ["too short", "abc"],
    ["10 KB", "x".repeat(10_000)],
    ["SQL", "' OR '1'='1"],
    ["emoji", "💥".repeat(32)],
  ])("%s token is a 404", async (_label, token) => {
    await seed();
    expect(await notFound(token)).toContain("404");
  });
});

describe("PG-03 the summary", () => {
  it("shows the booking, the stored estimate and a cancel link", async () => {
    await seed({ booking_date: "2026-11-05" });
    const html = await page();
    expect(html).toContain("Thanks, Anna.");
    expect(html).toContain("Thu, Nov 5, 2026");
    expect(html).toContain("123 Main St SW");
    expect(html).toContain("$462.50 + GST");
    expect(html).toContain("About 3 h 15 min");
    expect(html).not.toContain("hours 15 minutes");
    expect(html).toContain(`/cancel/${TOKEN}`);
  });

  it("says the confirmation was sent only when it was", async () => {
    await seed();
    expect(await page()).toContain("Confirmation sent to");
    expect(await page()).toContain("anna@example.com");
  });

  it("does not claim a confirmation when none went out", async () => {
    await seed({ confirmation_sent_at: null });
    const html = await page();
    expect(html).not.toContain("Confirmation sent to");
    expect(html).not.toContain("anna@example.com");
    expect(html).toMatch(/be in touch/i);
  });

  it("escapes what the customer typed", async () => {
    await seed({
      customer_name: `<img src=x onerror=alert(1)>`,
      customer_address: `<script>alert(1)</script>`,
    });
    const html = await page();
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
  });

  it("mentions the regular schedule for a recurring booking", async () => {
    await seed({ service_type: "regular", frequency: "weekly" });
    const html = await page();
    expect(html).toContain("Repeat");
    expect(html).toContain("Weekly");
  });

  it("shows a Repeat row for a recurring booking, and none for a single visit", async () => {
    await seed({ frequency: "biweekly" });
    const recurring = await page();
    expect(recurring).toContain("Repeat");
    expect(recurring).toContain("Every 2 weeks");

    await truncateAll();
    await seed({ frequency: "one-time" });
    expect(await page()).not.toContain("Repeat");
  });

  it("keeps the estimate and the time on their own short rows", async () => {
    await seed();
    const html = await page();
    expect(html).toMatch(/Estimate<[\s\S]*?\$462\.50 \+ GST/);
    expect(html).toMatch(/Time<[\s\S]*?About 3 h 15 min/);
    expect(html).not.toContain("+ GST · about");
  });

  it("stays a short acknowledgement: it does not list the service or the extras", async () => {
    await seed({
      service_type: "deep-clean",
      main_floor: ["kitchen"],
      fridge: "full",
      parking_instructions: "Visitor stall P12",
    });
    const html = await page();
    for (const text of [
      "Deep cleaning",
      "Fridge",
      "Visitor stall",
      "Cleaning",
    ]) {
      expect(html, text).not.toContain(text);
    }
  });
});

describe("PG-04 by status", () => {
  it("a cancelled booking says so and shows no summary or cancel link", async () => {
    await seed({ status: "cancelled" });
    const html = await page();
    expect(html).toContain("This booking was cancelled");
    expect(html).not.toContain("123 Main St SW");
    expect(html).not.toContain(`/cancel/${TOKEN}`);
    expect(html).toContain("/book-service");
  });

  it("a completed booking shows its summary but no cancel link", async () => {
    await seed({ status: "completed" });
    const html = await page();
    expect(html).toContain("123 Main St SW");
    expect(html).not.toContain(`/cancel/${TOKEN}`);
  });

  it("the page reads the booking fresh, so a later cancel shows up", async () => {
    const booking = await seed();
    expect(await page()).toContain("123 Main St SW");
    await getTestDb()
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", booking.id);
    expect(await page()).toContain("This booking was cancelled");
  });
});
