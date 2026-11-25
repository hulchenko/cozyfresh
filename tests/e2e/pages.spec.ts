import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  adminLogin,
  resetWorld,
  seedBooking,
  openBookingForm,
  openExtras,
  openNotes,
  choose,
} from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const PUBLIC = [
  "/",
  "/faq",
  "/get-your-price",
  "/book-service",
  "/privacy",
  "/terms",
];

test.describe("PG-01 / PG-02 public pages", () => {
  for (const url of PUBLIC) {
    test(`${url} loads with a title and one main heading`, async ({ page }) => {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      expect((await page.title()).trim().length).toBeGreaterThan(3);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
    });
  }

  test("an unknown page is a 404 with a way home", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("link", { name: /home/i }).first()
    ).toBeVisible();
  });

  test("the old routes that were removed stay gone", async ({ request }) => {
    for (const url of ["/api/bookings", "/api/availability", "/api/contact"]) {
      expect((await request.get(url)).status()).toBe(404);
    }
  });
});

test.describe("PG-05 / PG-06 search engines", () => {
  test("private pages ask not to be indexed", async ({ page }) => {
    const booking = await seedBooking();
    for (const url of [
      `/cancel/${booking.cancellation_token}`,
      `/thank-you/${booking.cancellation_token}`,
      "/admin/login",
    ]) {
      await page.goto(url);
      const robots = await page
        .locator("meta[name='robots']")
        .getAttribute("content");
      expect(robots, url).toMatch(/noindex/);
    }
  });

  test("robots.txt hides private routes and points at the sitemap", async ({
    request,
  }) => {
    const body = await (await request.get("/robots.txt")).text();
    for (const rule of [
      "Disallow: /admin",
      "Disallow: /api/",
      "Disallow: /cancel/",
      "Disallow: /thank-you/",
    ]) {
      expect(body).toContain(rule);
    }
    expect(body).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test("the sitemap lists public pages only", async ({ request }) => {
    const body = await (await request.get("/sitemap.xml")).text();
    const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]).pathname
    );
    expect(urls.sort()).toEqual([
      "/",
      "/book-service",
      "/faq",
      "/privacy",
      "/terms",
    ]);
  });
});

test.describe("PG-09 / PG-10 content and links", () => {
  test("the FAQ and terms list every travel-fee town and the cancellation policy", async ({
    page,
  }) => {
    for (const url of ["/faq", "/terms"]) {
      await page.goto(url);
      const text = (await page.locator("main").textContent()) ?? "";
      for (const town of [
        "Airdrie",
        "Chestermere",
        "Cochrane",
        "Okotoks",
        "Strathmore",
      ]) {
        expect(text, `${url} mentions ${town}`).toContain(town);
      }
    }
    await page.goto("/faq");
    const faq = (await page.locator("main").textContent()) ?? "";
    expect(faq).toContain("Cancelling with less than 24 hours notice");
    expect(faq).toContain("Rescheduling is free with 24 hours notice or more");
  });

  test("every internal link on the public pages resolves", async ({
    page,
    request,
  }) => {
    const seen = new Set<string>();
    for (const url of PUBLIC) {
      await page.goto(url);
      const hrefs = await page
        .locator("a[href]")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
      for (const href of hrefs) {
        if (href.startsWith("/") && !href.startsWith("//"))
          seen.add(href.split("#")[0] || "/");
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(5);
    for (const href of seen) {
      const response = await request.get(href);
      expect(response.status(), href).toBeLessThan(400);
    }
  });

  test("phone, text and email links are well formed", async ({ page }) => {
    for (const url of PUBLIC) {
      await page.goto(url);
      const hrefs = await page
        .locator("a[href^='tel:'], a[href^='sms:'], a[href^='mailto:']")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
      for (const href of hrefs) {
        if (href.startsWith("mailto:"))
          expect(href).toMatch(/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}/i);
        else expect(href).toMatch(/^(tel|sms):\+?\d[\d-]{9,}$/);
      }
    }
  });
});

test.describe("PG-11 / AU-11 / AB-10 nothing secret leaves the server", () => {
  const secrets = () =>
    [
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      process.env.ADMIN_PASSWORD,
      process.env.CRON_SECRET,
      process.env.AUTH_SECRET,
      process.env.RESEND_API_KEY,
    ].filter((v): v is string => !!v && v.length > 8);

  test("pages carry no powered-by header and no secrets", async ({
    request,
  }) => {
    for (const url of [...PUBLIC, "/admin/login"]) {
      const response = await request.get(url);
      expect(response.headers()["x-powered-by"], url).toBeUndefined();
      const body = await response.text();
      for (const secret of secrets()) expect(body, url).not.toContain(secret);
    }
  });

  test("the browser bundles contain no secrets", async () => {
    const root = path.resolve(process.cwd(), ".next/static");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(js|css|html|json)$/.test(entry.name)) files.push(full);
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      for (const secret of secrets()) expect(text, file).not.toContain(secret);
    }
  });

  test("the admin API surface is closed to the public", async ({ request }) => {
    const unauthenticated = await request.get("/admin/dashboard", {
      maxRedirects: 0,
    });
    expect([302, 303, 307, 308]).toContain(unauthenticated.status());
  });
});

test.describe("E2E-12 accessibility", () => {
  // Serious and critical problems fail the build. Colour contrast is excluded
  // for now: the brand green on white/cream falls short of WCAG AA in several
  // places, which is a design decision (see docs/test-plan.md, known findings).
  // label-content-name-mismatch comes from react-day-picker's own day buttons
  // ("1" shown, "Thursday, October 1st, 2026" announced).
  const KNOWN = new Set(["color-contrast", "label-content-name-mismatch"]);
  async function scan(page: import("@playwright/test").Page, label: string) {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const blocking = results.violations.filter(
      (v) =>
        (v.impact === "serious" || v.impact === "critical") && !KNOWN.has(v.id)
    );
    const summary = blocking.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes
          .map((n) => n.target.join(" "))
          .slice(0, 3)
          .join(" | ")}`
    );
    expect(summary, `${label}\n${summary.join("\n")}`).toEqual([]);
  }

  for (const url of PUBLIC) {
    test(`${url} has no serious or critical problems`, async ({ page }) => {
      await page.goto(url);
      await scan(page, url);
    });
  }

  test("the booking form, its dialogs and the calendar have none", async ({
    page,
  }) => {
    await openBookingForm(page);
    await scan(page, "form");
    const extras = await openExtras(page);
    await scan(page, "extras dialog");
    await extras.getByRole("button", { name: "Done" }).click();
    const notes = await openNotes(page);
    await scan(page, "notes dialog");
    await notes.getByRole("button", { name: "Done" }).click();
    await choose(page, "Day", /Choose a date/);
    await scan(page, "calendar");
  });

  test("the cancel page, thank-you page and login have none", async ({
    page,
  }) => {
    const booking = await seedBooking();
    for (const url of [
      `/cancel/${booking.cancellation_token}`,
      `/thank-you/${booking.cancellation_token}`,
      "/admin/login",
    ]) {
      await page.goto(url);
      await scan(page, url);
    }
    await adminLogin(page);
    // The dashboard streams in behind a skeleton that has no title yet.
    await expect(page).toHaveTitle(/Admin Dashboard/);
    await scan(page, "dashboard");
  });
});

test.describe("E2E-13 page interactions", () => {
  test("FAQ answers open and close", async ({ page }) => {
    await page.goto("/faq");
    const first = page.locator("details").first();
    await expect(first).not.toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).not.toHaveAttribute("open", "");
  });

  test("the header navigation reaches Home, FAQ and Book", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("link", { name: "FAQ" }).click();
    await expect(page).toHaveURL(/\/faq$/);
    await nav.getByRole("link", { name: "Book" }).click();
    await expect(page).toHaveURL(/\/book-service$/);
    await nav.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL("http://localhost:3100/");
  });

  test("the skip link jumps to the main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to main content" })
    ).toBeFocused();
  });
});
