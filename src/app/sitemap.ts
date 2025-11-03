import type { MetadataRoute } from "next";
import { COMPANY_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = COMPANY_URL;
  return [
    { url: `${base}/`, priority: 1, changeFrequency: "weekly" },
    { url: `${base}/services`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${base}/about`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${base}/faq`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${base}/contact`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${base}/book-service`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${base}/terms`, priority: 0.5, changeFrequency: "yearly" },
    { url: `${base}/privacy`, priority: 0.5, changeFrequency: "yearly" },
  ];
}
