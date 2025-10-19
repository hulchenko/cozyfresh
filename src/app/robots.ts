import type { MetadataRoute } from "next";
import { COMPANY_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const host = COMPANY_URL;
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${host}/sitemap.xml`,
    host,
  };
}
