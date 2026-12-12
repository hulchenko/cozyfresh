import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { metadata as cancelMetadata } from "@/app/cancel/[token]/page";
import { metadata as thankYouMetadata } from "@/app/thank-you/layout";
import { metadata as loginMetadata } from "@/app/admin/login/page";

describe("PG-05 crawlers", () => {
  it("robots.txt keeps crawlers out of private and token-bearing routes", () => {
    const { rules } = robots();
    expect(rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/cancel/", "/thank-you/"],
    });
  });

  it("robots.txt points to the sitemap", () => {
    expect(robots().sitemap).toBe("https://www.cozyfresh.ca/sitemap.xml");
  });

  it("the sitemap lists exactly the public pages", () => {
    expect(sitemap().map(({ url }) => new URL(url).pathname)).toEqual([
      "/",
      "/book-service",
      "/faq",
      "/terms",
      "/privacy",
    ]);
  });

  it.each([
    ["cancel", cancelMetadata],
    ["thank-you", thankYouMetadata],
    ["admin login", loginMetadata],
  ])("the %s page asks not to be indexed", (_page, metadata) => {
    expect(JSON.stringify(metadata.robots)).toMatch(/noindex|"index":false/);
  });
});
