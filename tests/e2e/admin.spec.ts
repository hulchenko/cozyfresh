import { expect, test, type Page } from "@playwright/test";
import { addDays, businessDate } from "@/lib/booking-utils";
import {
  adminLogin,
  db,
  openDate,
  outbox,
  pickDate,
  resetWorld,
  seedBooking,
  storedBookings,
  addOneRoom,
  openBookingWizard,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const WRONG = "Invalid username or password";
const card = (page: Page, name: string) =>
  page.locator("div.bg-muted").filter({ hasText: name }).first();

test.describe("AU / E2E-08 signing in", () => {
  test("AU-07 the dashboard needs a login and returns you there afterwards", async ({
    page,
  }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(
      /\/admin\/login\?callbackUrl=%2Fadmin%2Fdashboard/
    );
    await adminLogin(page);
    await expect(page).toHaveURL(/\/admin\/dashboard/);
  });

  test("AU-02 a wrong password or username shows one generic message", async ({
    page,
  }) => {
    await adminLogin(page, "nope");
    await expect(page.getByText(WRONG)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/login");
    await page.getByLabel("Username").fill("someone-else");
    await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page.getByText(WRONG)).toBeVisible();
  });

  test("AU-03 five wrong guesses lock the login, even for the right password", async ({
    page,
  }) => {
    for (let i = 0; i < 5; i++) {
      await adminLogin(page, `wrong-${i}`);
      await expect(page.getByText(WRONG)).toBeVisible();
    }
    await adminLogin(page, undefined, { waitForDashboard: false });
    await expect(page.getByText(WRONG)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("AU-08 a callbackUrl pointing off-site is ignored", async ({ page }) => {
    await page.goto("/admin/login?callbackUrl=https://evil.example/steal");
    await page.getByLabel("Username").fill(process.env.ADMIN_USERNAME!);
    await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/localhost:3100\/admin\/dashboard/);
  });

  test("AU-09 signing out ends the session", async ({ page }) => {
    await adminLogin(page);
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await page.getByRole("button", { name: "Sign Out" }).click();
    await expect(page).toHaveURL("http://localhost:3100/");
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("AU-10 the auth endpoints grant nothing without credentials", async ({
    page,
    request,
  }) => {
    const session = await request.get("/api/auth/session");
    expect(await session.json()).toBeNull();
    const csrf = await request.get("/api/auth/csrf");
    const { csrfToken } = await csrf.json();
    const forged = await request.post("/api/auth/callback/credentials", {
      form: {
        csrfToken,
        username: process.env.ADMIN_USERNAME!,
        password: "wrong",
      },
      maxRedirects: 0,
    });
    expect(forged.status()).toBeLessThan(500);
    expect(await (await request.get("/api/auth/session")).json()).toBeNull();
    const noCsrf = await request.post("/api/auth/callback/credentials", {
      form: {
        username: process.env.ADMIN_USERNAME!,
        password: process.env.ADMIN_PASSWORD!,
      },
      maxRedirects: 0,
    });
    expect(await (await request.get("/api/auth/session")).json()).toBeNull();
    expect(noCsrf.status()).toBeLessThan(500);
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("the session cookie is not readable by scripts", async ({
    page,
    context,
  }) => {
    await adminLogin(page);
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    const session = (await context.cookies()).find((c) =>
      /session-token/.test(c.name)
    );
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).not.toBe("None");
  });
});

test.describe("E2E-08 the dashboard", () => {
  test("lists bookings by status, with counts", async ({ page }) => {
    await seedBooking({
      customer_name: "Active Anna",
      booking_date: openDate(2),
    });
    await seedBooking({
      customer_name: "Done Dave",
      status: "completed",
      booking_date: addDays(businessDate(), -3),
    });
    await seedBooking({
      customer_name: "Gone Gina",
      status: "cancelled",
      booking_date: openDate(5),
    });
    await adminLogin(page);
    await expect(page.getByText("Active Anna")).toBeVisible();
    await expect(page.getByText("Done Dave")).toHaveCount(0);

    await page.getByRole("link", { name: /Completed/ }).click();
    await expect(page.getByText("Done Dave")).toBeVisible();
    await page.getByRole("link", { name: /Cancelled/ }).click();
    await expect(page.getByText("Gone Gina")).toBeVisible();
    await page.goto("/admin/dashboard?status=bogus&section=whatever");
    await expect(page.getByText("Active Anna")).toBeVisible();
  });

  test("shows an empty state", async ({ page }) => {
    await adminLogin(page);
    await expect(page.getByText("No active bookings found")).toBeVisible();
  });

  test("completing: allowed on the day, refused before it", async ({
    page,
  }) => {
    await seedBooking({
      customer_name: "Today Tina",
      booking_date: businessDate(),
    });
    await seedBooking({
      customer_name: "Later Larry",
      booking_date: openDate(3),
    });
    await adminLogin(page);

    await card(page, "Later Larry")
      .getByRole("button", { name: "Complete" })
      .click();
    await expect(page.getByText(/on or after its date/i)).toBeVisible();
    expect(
      (await storedBookings()).find((b) => b.customer_name === "Later Larry")!
        .status
    ).toBe("active");

    await card(page, "Today Tina")
      .getByRole("button", { name: "Complete" })
      .click();
    await expect(page.getByText("Today Tina")).toHaveCount(0);
    const tina = (await storedBookings()).find(
      (b) => b.customer_name === "Today Tina"
    )!;
    expect(tina.status).toBe("completed");
    expect(tina.completed_at).not.toBeNull();
  });

  test("cancelling asks first, then emails the customer and the business", async ({
    page,
  }) => {
    await seedBooking({
      customer_name: "Cancel Carl",
      customer_email: "carl@example.com",
      booking_date: openDate(2),
    });
    await adminLogin(page);
    await card(page, "Cancel Carl")
      .getByRole("button", { name: "Cancel" })
      .click();
    await card(page, "Cancel Carl").getByRole("button", { name: "No" }).click();
    expect((await storedBookings())[0].status).toBe("active");

    await card(page, "Cancel Carl")
      .getByRole("button", { name: "Cancel" })
      .click();
    await card(page, "Cancel Carl")
      .getByRole("button", { name: "Yes" })
      .click();
    await expect(page.getByText("Cancel Carl")).toHaveCount(0);
    expect((await storedBookings())[0]).toMatchObject({
      status: "cancelled",
      late_cancellation: false,
    });
    expect(await outbox.to("carl@example.com")).toHaveLength(1);
    expect(await outbox.to(process.env.ADMIN_EMAIL!)).toHaveLength(1);
  });

  test("a booking whose emails did not go out is flagged", async ({ page }) => {
    await seedBooking({
      customer_name: "Flag Fiona",
      confirmation_sent_at: null,
      admin_notified_at: null,
    });
    await adminLogin(page);
    await expect(page.getByText("Customer email not sent")).toBeVisible();
    await expect(page.getByText("Admin email not sent")).toBeVisible();
  });

  test("a late cancellation is flagged on the cancelled tab", async ({
    page,
  }) => {
    await seedBooking({
      customer_name: "Late Lena",
      status: "cancelled",
      late_cancellation: true,
    });
    await adminLogin(page);
    await page.getByRole("link", { name: /Cancelled/ }).click();
    await expect(page.getByText(/Late cancellation/)).toBeVisible();
  });

  test("shows the stored estimate and the city", async ({ page }) => {
    await seedBooking({
      customer_name: "Airdrie Alex",
      city: "airdrie",
      estimated_subtotal_cents: 46250,
      travel_fee_cents: 5000,
      gst_cents: 2313,
      estimated_total_cents: 48563,
    });
    await adminLogin(page);
    await expect(page.getByText("$462.50 + GST")).toBeVisible();
    await expect(page.getByText(/Airdrie/).first()).toBeVisible();
  });
});

test.describe("E2E-08 busy days", () => {
  const calendar = (page: Page) =>
    page.goto("/admin/dashboard?section=calendar");

  test("mark a day busy, see customers lose it, then remove it", async ({
    page,
    browser,
  }) => {
    const day = openDate(4);
    await adminLogin(page);
    await calendar(page);
    await pickDate(page, day);
    await page.getByLabel("Note (optional)").fill("Phone job");
    await page.getByRole("button", { name: /^Mark .* busy$/ }).click();
    await expect
      .poll(
        async () =>
          (await db().from("manual_day_blocks").select("*")).data?.length
      )
      .toBe(1);
    await expect(page.getByText("Phone job")).toBeVisible();

    const customerPage = await (await browser.newContext()).newPage();
    await openBookingWizard(customerPage);
    await customerPage
      .getByLabel("Home Size *")
      .selectOption({ label: "Under 1,200 sq ft" });
    await addOneRoom(customerPage);
    await customerPage
      .getByRole("button", { name: "Continue" })
      .first()
      .click();
    await customerPage
      .getByRole("button", { name: "Continue" })
      .first()
      .click();
    await expect(
      customerPage.locator(`td[data-day="${day}"] button`)
    ).toBeDisabled();

    await page.getByRole("button", { name: "Remove" }).click();
    await page.getByRole("button", { name: "Yes" }).click();
    await expect
      .poll(
        async () =>
          (await db().from("manual_day_blocks").select("*")).data?.length
      )
      .toBe(0);
  });

  test("a day that already has a booking cannot even be selected", async ({
    page,
  }) => {
    const day = openDate(4);
    await seedBooking({ booking_date: day });
    await adminLogin(page);
    await calendar(page);
    for (
      let i = 0;
      i < 3 && !(await page.locator(`td[data-day="${day}"] button`).count());
      i++
    ) {
      await page.getByRole("button", { name: /next month/i }).click();
    }
    await expect(page.locator(`td[data-day="${day}"] button`)).toBeDisabled();
  });
});
