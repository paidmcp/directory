import type { MetadataRoute } from "next";
import { collections } from "@/lib/collections";
import { clientFeatures, clientPath } from "@/lib/content/client";
import { collectionIndex } from "@/lib/content/collections";
import { setupApps, setupPath } from "@/lib/content/setup";
import { mcps } from "@/lib/directory";
import { mcpPath } from "@/lib/format";
import { GUIDE_SLUGS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    ...GUIDE_SLUGS.map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...["", ...clientFeatures.map((feature) => feature.slug)].map((slug) => ({
      url: `${SITE_URL}${clientPath(slug || undefined)}`,
      changeFrequency: "monthly" as const,
      priority: slug ? 0.7 : 0.8,
    })),
    ...[undefined, ...setupApps.map((app) => app.slug)].map((slug) => ({
      url: `${SITE_URL}${setupPath(slug)}`,
      changeFrequency: "monthly" as const,
      priority: slug ? 0.6 : 0.7,
    })),
    {
      url: `${SITE_URL}/changelog`,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/status`,
      changeFrequency: "daily",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...mcps.map((mcp) => ({
      url: `${SITE_URL}${mcpPath(mcp.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      lastModified: mcp.addedAt,
    })),
    ...Object.values(collectionIndex).map((index) => ({
      url: `${SITE_URL}${index.path}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...collections.map((collection) => ({
      url: `${SITE_URL}${collection.path}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
      // A collection changes when a listing joins it.
      lastModified: collection.mcps
        .map((mcp) => mcp.addedAt)
        .sort()
        .at(-1),
    })),
  ];
}
