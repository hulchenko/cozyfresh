import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.crystalcleancalgary.example";
  return [
    { url: `${base}/`, priority: 1, changeFrequency: "weekly" },
    { url: `${base}/contact`, priority: 0.8, changeFrequency: "monthly" },
  ];
}
