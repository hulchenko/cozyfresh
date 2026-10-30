import { expect, test } from "@playwright/test";
import { readFileSync, statSync } from "node:fs";
import { adminLogin, resetWorld, seedBooking } from "./support/helpers";

// The web server writes its output here (see webServer.command in playwright.config.ts).
const SERVER_LOG = ".next/e2e-server.log";

test.beforeEach(resetWorld);

const logSize = () => statSync(SERVER_LOG).size;
const logSince = (offset: number) =>
  readFileSync(SERVER_LOG).subarray(offset).toString("utf8");

test("E2E-15 request-time pages do not log prerender errors", async ({
  page,
}) => {
  const booking = await seedBooking();
  const start = logSize();

  await page.goto(`/thank-you/${booking.cancellation_token}`);
  await expect(page.getByRole("heading", { name: /received/i })).toBeVisible();

  await page.goto(`/cancel/${booking.cancellation_token}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await adminLogin(page);
  await expect(page.getByText(booking.customer_name).first()).toBeVisible();

  // The server writes its log through a pipe, so allow it a moment to flush.
  await page.waitForTimeout(500);

  const output = logSince(start);
  expect(output).not.toContain("unstable value");
  expect(output).not.toContain("During prerendering");
  expect(output).not.toContain("Error fetching booking by token");
});
