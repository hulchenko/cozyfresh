import type { MetadataRoute } from "next";
import { COMPANY_URL } from "@/lib/constants";

const PATHS = ["/", "/book-service", "/faq", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${COMPANY_URL}${path}` }));
}
