import type { MetadataRoute } from "next";
import { COMPANY_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or token-bearing routes; no reason for crawlers to fetch them.
      disallow: ["/admin", "/api/", "/cancel/", "/thank-you/"],
    },
    sitemap: `${COMPANY_URL}/sitemap.xml`,
  };
}
