import type { MetadataRoute } from "next";
import { COMPANY_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = COMPANY_URL;
  return [
    { url: `${base}/`, priority: 1, changeFrequency: "weekly" },
    { url: `${base}/contact`, priority: 0.8, changeFrequency: "monthly" },
  ];
}
