import { expect, test } from "@playwright/test";
import { adminLogin, resetWorld } from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

test("the dashboard needs a login, and signing out ends the session", async ({
  page,
}) => {
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(
    /\/admin\/login\?callbackUrl=%2Fadmin%2Fdashboard/
  );
  await adminLogin(page);
  await expect(page).toHaveURL(/\/admin\/dashboard/);

  await page.getByRole("button", { name: "Sign Out" }).click();
  await expect(page).toHaveURL("http://localhost:3100/");
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(/\/admin\/login/);
});
