import type { MetadataRoute } from "next";
import { GUIDES, TYPE_PAGES } from "@/lib/seo-content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://qrziply.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/bulk-qr-code-generator",
    "/qr-code-with-logo",
    "/guides",
    "/faq",
    "/history",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  for (const tp of TYPE_PAGES) {
    entries.push({
      url: `${baseUrl}/${tp.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    });
  }

  for (const g of GUIDES) {
    entries.push({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
