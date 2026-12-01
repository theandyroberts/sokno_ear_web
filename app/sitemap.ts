import type { MetadataRoute } from "next";
import { loadEpisodes } from "@/lib/episodes";
import { loadAlerts } from "@/lib/alerts";

export const dynamic = "force-dynamic";

const BASE = "https://soknoear.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const episodes = loadEpisodes();
  return [
    { url: BASE, lastModified: episodes[0]?.date, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/dirtysouthparty`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/parking`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/archive`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE}/about`, changeFrequency: "yearly", priority: 0.4 },
    ...loadAlerts().map((a) => ({ url: `${BASE}/alerts/${a.slug}`, lastModified: a.from, changeFrequency: "daily" as const, priority: 0.7 })),
    ...episodes.map((e) => ({
      url: `${BASE}/${e.slug}`,
      lastModified: e.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Story permalinks rank on their own (the feature's permalink canonicalizes to
    // the episode page, so it stays out of the map).
    ...episodes.flatMap((e) =>
      e.stories.map((s) => ({
        url: `${BASE}/${e.slug}/${s.id}`,
        lastModified: e.date,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }))
    ),
  ];
}
