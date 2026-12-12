import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import CancelBookingPage from "@/app/cancel/[token]/page";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { truncateAll } from "../setup/db";
import { insertBooking, type Row } from "../helpers/db-rows";

// The page waits for a request; there is none when a test calls it directly.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));

// Frozen at Tue 2026-11-03 10:00 Edmonton.
const TOKEN = "A".repeat(32);

const seed = (overrides: Row = {}) =>
  insertBooking({
    cancellation_token: TOKEN,
    customer_address: "123 Main St SW",
    booking_date: "2026-11-05",
    estimated_subtotal_cents: 46250,
    ...overrides,
  });

const page = async (token = TOKEN) =>
  renderToStaticMarkup(
    await CancelBookingPage({ params: Promise.resolve({ token }) } as never)
  );

beforeEach(async () => {
  await truncateAll();
  freezeClock();
});
afterEach(unfreezeClock);

describe("E2E-07 the cancel page", () => {
  it("in good time it offers to cancel or keep the booking, with no warning", async () => {
    await seed();
    const html = await page();
    expect(html).toContain("Cancel this booking?");
    expect(html).toContain("Thu, Nov 5, 2026");
    expect(html).toContain("123 Main St SW");
    expect(html).toContain("$462.50 + GST");
    expect(html).toContain(`href="/thank-you/${TOKEN}"`);
    expect(html).toContain("Keep my booking");
    expect(html).toContain("Cancel booking");
    expect(html).not.toMatch(/less than 24 hours/i);
  });

  it("under 24 hours it warns about the two-hour minimum charge", async () => {
    await seed({ booking_date: "2026-11-04" });
    const html = await page();
    expect(html).toContain("Cancel this booking?");
    expect(html).toMatch(/less than 24 hours away/);
    expect(html).toContain("$180");
  });

  it("on the day itself online cancelling is closed and points to a phone", async () => {
    await seed({ booking_date: "2026-11-03" });
    const html = await page();
    expect(html).toContain("Too late to cancel online");
    expect(html).toContain("Text us");
    expect(html).not.toContain("Cancel booking");
  });

  it("an already cancelled booking offers to book again", async () => {
    await seed({ status: "cancelled" });
    const html = await page();
    expect(html).toContain("Already cancelled");
    expect(html).toContain('href="/book-service"');
    expect(html).not.toContain("Cancel booking");
  });

  it("a completed booking cannot be cancelled", async () => {
    await seed({ status: "completed", booking_date: "2026-10-31" });
    const html = await page();
    expect(html).toContain("This booking is complete");
    expect(html).not.toContain("Cancel booking");
  });

  it.each([
    ["unknown", "B".repeat(32)],
    ["short", "nope"],
    ["500 character", "x".repeat(500)],
    ["SQL", "' OR 1=1"],
  ])("an %s token finds no booking", async (_label, token) => {
    await seed();
    const html = await page(token);
    expect(html).toContain("We can&#x27;t find that booking");
    expect(html).not.toContain("123 Main St SW");
  });
});
