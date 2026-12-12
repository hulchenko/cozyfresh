import { expect, test } from "@playwright/test";
import { adminLogin, resetWorld } from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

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
